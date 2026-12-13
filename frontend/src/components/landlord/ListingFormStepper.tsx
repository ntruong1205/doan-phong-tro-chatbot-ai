import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Send,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { ApiClientError, apiRequest } from '../../services/apiClient'
import { landlordService } from '../../services/landlordService'
import { ListingStatus } from '../../types/api'
import type { AmenitySummary, AreaSummary, Listing, ListingInput, ListingPatch, ListingResult } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'
import { LocationPickerMap } from '../map/LocationPickerMap'

interface ListingFormStepperProps {
  mode: 'create' | 'edit'
  initialListing?: Listing
  rejectionReason?: string | null
  availableAreas?: AreaSummary[]
  availableAmenities?: AmenitySummary[]
  listingsListPath: string
  previewMode?: boolean
}

interface LocalPreviewImage {
  file: File
  id: string
  name: string
  previewUrl: string
}

interface FormValues {
  title: string
  description: string
  monthlyRentVnd: string
  sizeM2: string
  contact: string
  areaId: string
  address: string
  latitude: number | null
  longitude: number | null
  amenityIds: number[]
  existingImageKeys: string[]
}

type FieldErrorMap = Partial<Record<keyof FormValues, string>>

const STEPS = [
  { number: 1, title: 'Thông tin cơ bản' },
  { number: 2, title: 'Địa chỉ & vị trí' },
  { number: 3, title: 'Tiện ích & hình ảnh' },
  { number: 4, title: 'Xem lại & gửi duyệt' },
] as const

function formatThousandsVnd(rawDigits: string): string {
  if (!rawDigits) return ''
  const num = Number(rawDigits)
  if (!Number.isFinite(num)) return rawDigits
  return new Intl.NumberFormat('vi-VN').format(num)
}

function buildInitialValues(listing?: Listing): FormValues {
  return {
    title: listing?.title ?? '',
    description: listing?.description ?? '',
    monthlyRentVnd: listing?.monthlyRentVnd ?? '',
    sizeM2: listing?.sizeM2 ?? '',
    contact: listing?.contact ?? '',
    areaId: listing?.area?.id ?? '',
    address: listing?.address ?? '',
    latitude: listing?.latitude !== null && listing?.latitude !== undefined ? Number(listing.latitude) : null,
    longitude: listing?.longitude !== null && listing?.longitude !== undefined ? Number(listing.longitude) : null,
    amenityIds: listing?.amenities?.map((a) => Number(a.id)).filter((n) => Number.isSafeInteger(n) && n > 0) ?? [],
    existingImageKeys: listing?.imageKeys ?? listing?.images ?? [],
  }
}

export function ListingFormStepper({
  mode,
  initialListing,
  rejectionReason,
  availableAreas: seedAreas,
  availableAmenities: seedAmenities,
  listingsListPath,
  previewMode = false,
}: ListingFormStepperProps) {
  const { accessToken } = useAuth()
  const [step, setStep] = useState(1)
  const [values, setValues] = useState<FormValues>(() => buildInitialValues(initialListing))
  const [localImages, setLocalImages] = useState<LocalPreviewImage[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [errors, setErrors] = useState<FieldErrorMap>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submittedResult, setSubmittedResult] = useState<ListingResult | null>(null)

  const [availableAreas, setAreas] = useState(seedAreas ?? [])
  const [availableAmenities, setAmenities] = useState(seedAmenities ?? [])
  const [roomType, setRoomType] = useState(initialListing?.roomType ?? '')
  const [draftId, setDraftId] = useState('')
  const [drafts, setDrafts] = useState<{ id: string; input: ListingPatch }[]>([])
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (previewMode || !accessToken) return
    const controller = new AbortController()
    const options = { token: accessToken, signal: controller.signal }
    Promise.all([
      apiRequest<AreaSummary[]>('/areas', options),
      apiRequest<AmenitySummary[]>('/amenities', options),
      mode === 'create' ? apiRequest<typeof drafts>('/listings/drafts', options) : Promise.resolve([]),
    ]).then(([areas, amenities, items]) => {
      setAreas(areas)
      setAmenities(amenities)
      setDrafts(items)
    }).catch(() => { if (!controller.signal.aborted) setNotice('Không thể tải danh mục hoặc nháp. Hãy tải lại trang.') })
    return () => controller.abort()
  }, [accessToken, mode, previewMode])

  const upload = async () => {
    const keys = [...values.existingImageKeys]
    if (keys.length + localImages.length > 20) throw new Error('Tối đa 20 ảnh.')
    for (const image of localImages) {
      const body = new FormData()
      body.append('file', image.file)
      const result = await apiRequest<{ objectKey: string }>('/media/upload', { token: accessToken, method: 'POST', body })
      keys.push(result.objectKey)
      setValues(prev => ({ ...prev, existingImageKeys: [...prev.existingImageKeys, result.objectKey] }))
      removeLocalImage(image.id)
    }
    return keys
  }

  const loadDraft = (id: string) => {
    const input = drafts.find(row => row.id === id)?.input ?? {}
    if (!window.confirm('Thay nội dung đang nhập bằng bản đã chọn?')) return
    localImages.forEach(img => URL.revokeObjectURL(img.previewUrl))
    setLocalImages([])
    setDraftId(id)
    setValues({ title: input.title ?? '', description: input.description ?? '', contact: input.contact ?? '',
      areaId: String(input.areaId ?? ''), address: input.address ?? '', monthlyRentVnd: String(input.monthlyRentVnd ?? ''),
      sizeM2: String(input.sizeM2 ?? ''), latitude: input.latitude ?? null, longitude: input.longitude ?? null,
      existingImageKeys: input.imageKeys ?? [], amenityIds: input.amenityIds ?? [] })
    setRoomType(input.roomType ?? '')
    setStep(1)
    setErrors({})
    setNotice('')
    setSubmitError(null)
  }

  const saveDraft = async () => {
    if (!accessToken || submitting) return
    setSubmitting(true)
    try {
      const input: ListingPatch = {
        roomType: roomType || undefined, title: values.title.trim() || undefined,
        description: values.description.trim() || undefined, contact: values.contact.trim() || undefined,
        address: values.address.trim() || undefined, areaId: Number(values.areaId) || undefined,
        sizeM2: Number(values.sizeM2) || undefined, monthlyRentVnd: Number(values.monthlyRentVnd) || undefined,
        latitude: values.latitude, longitude: values.longitude, imageKeys: await upload(), amenityIds: values.amenityIds,
      }
      const { id } = await apiRequest<{ id: string }>('/listings/drafts' + (draftId ? '/' + draftId : ''),
        { method: draftId ? 'PATCH' : 'POST', token: accessToken, body: input })
      setDraftId(id)
      setDrafts(prev => [{ id, input }, ...prev.filter(row => row.id !== id)])
      setNotice('Đã lưu nháp trên tài khoản chủ trọ.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Không thể lưu nháp.') }
    finally { setSubmitting(false) }
  }

  const deleteDraft = async () => {
    if (!draftId || !accessToken || !window.confirm('Xóa bản nháp này trên máy chủ?')) return
    setSubmitting(true)
    try {
      await apiRequest('/listings/drafts/' + draftId, { method: 'DELETE', token: accessToken })
      setDrafts(prev => prev.filter(row => row.id !== draftId))
      setDraftId('')
      setNotice('Đã xóa bản nháp. Nội dung biểu mẫu vẫn được giữ.')
    } catch { setNotice('Không thể xóa nháp.') }
    finally { setSubmitting(false) }
  }

  const stepperTopRef = useRef<HTMLElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const localImagesRef = useRef<LocalPreviewImage[]>([])

  useEffect(() => {
    localImagesRef.current = localImages
  }, [localImages])

  useEffect(() => {
    return () => {
      for (const img of localImagesRef.current) {
        URL.revokeObjectURL(img.previewUrl)
      }
    }
  }, [])

  const updateField = <K extends keyof FormValues>(key: K, next: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: next }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validateStep = (targetStep: number): FieldErrorMap => {
    const nextErrors: FieldErrorMap = {}

    if (targetStep === 1 || targetStep === 4) {
      if (!values.title.trim()) nextErrors.title = 'Vui lòng nhập tiêu đề tin đăng.'
      if (!values.description.trim()) nextErrors.description = 'Vui lòng nhập mô tả phòng.'

      const rent = Number(values.monthlyRentVnd)
      if (!values.monthlyRentVnd.trim() || !Number.isSafeInteger(rent) || rent <= 0) {
        nextErrors.monthlyRentVnd = 'Giá thuê phải là số nguyên dương (VNĐ).'
      }

      const size = Number(values.sizeM2)
      if (!values.sizeM2.trim() || !Number.isFinite(size) || size <= 0) {
        nextErrors.sizeM2 = 'Diện tích phải là số lớn hơn 0 (m²).'
      }

      if (!values.contact.trim()) {
        nextErrors.contact = 'Vui lòng nhập thông tin liên hệ.'
      }
    }

    if (targetStep === 2 || targetStep === 4) {
      const areaIdNum = Number(values.areaId)
      if (!values.areaId.trim() || !Number.isSafeInteger(areaIdNum) || areaIdNum <= 0) {
        nextErrors.areaId = 'Vui lòng chọn hoặc nhập mã khu vực hợp lệ (>= 1).'
      }
      if (values.latitude === null || values.longitude === null) nextErrors.address = 'Hãy chọn vị trí trên bản đồ để gửi duyệt.'
      if (!values.address.trim()) {
        nextErrors.address = 'Vui lòng nhập địa chỉ chi tiết.'
      }
    }

    return nextErrors
  }

  const scrollToStepper = () => {
    if (stepperTopRef.current) {
      stepperTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNext = () => {
    const stepErrors = validateStep(step)
    setErrors(stepErrors)
    if (Object.keys(stepErrors).length > 0) return
    setStep((prev) => Math.min(4, prev + 1))
    scrollToStepper()
  }

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1))
    scrollToStepper()
  }

  const appendFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const next: LocalPreviewImage[] = []
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) continue
      next.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name, file,
        previewUrl: URL.createObjectURL(file),
      })
    }
    if (next.length > 0) {
      setLocalImages((prev) => [...prev, ...next])
    }
  }

  const moveLocalImage = (index: number, delta: -1 | 1) => {
    setLocalImages((prev) => {
      const target = index + delta
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(index, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  const removeLocalImage = (id: string) => {
    setLocalImages((prev) => {
      const found = prev.find((img) => img.id === id)
      if (found) URL.revokeObjectURL(found.previewUrl)
      return prev.filter((img) => img.id !== id)
    })
  }

  const moveExistingKey = (index: number, delta: -1 | 1) => {
    const copy = [...values.existingImageKeys]
    const target = index + delta
    if (target < 0 || target >= copy.length) return
    const [moved] = copy.splice(index, 1)
    copy.splice(target, 0, moved)
    updateField('existingImageKeys', copy)
  }

  const removeExistingKey = (index: number) => {
    updateField(
      'existingImageKeys',
      values.existingImageKeys.filter((_, i) => i !== index),
    )
  }

  const toggleAmenity = (id: number) => {
    const exists = values.amenityIds.includes(id)
    updateField(
      'amenityIds',
      exists ? values.amenityIds.filter((item) => item !== id) : [...values.amenityIds, id],
    )
  }

  const selectedAreaName = useMemo(() => {
    const found = availableAreas.find((a) => a.id === values.areaId)
    if (found) return found.name
    return values.areaId ? `Khu vực #${values.areaId}` : 'Chưa chọn'
  }, [availableAreas, values.areaId])

  const allRequiredErrors = validateStep(4)
  const hasAllRequiredFields = Object.keys(allRequiredErrors).length === 0

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitError(null)
    const finalErrors = validateStep(4)
    setErrors(finalErrors)
    if (Object.keys(finalErrors).length > 0) {
      if (finalErrors.title || finalErrors.description || finalErrors.monthlyRentVnd || finalErrors.sizeM2 || finalErrors.contact) {
        setStep(1)
      } else {
        setStep(2)
      }
      return
    }

    if (previewMode || !accessToken) {
      setSubmitError(
        'Chức năng gửi tin lên máy chủ yêu cầu đăng nhập tài khoản Chủ trọ và kết nối hệ thống dữ liệu.',
      )
      return
    }

    setSubmitting(true)
    try {
      const keys = await upload()
      if (mode === 'create') {
        const payload: ListingInput = {
          areaId: Number(values.areaId),
          title: values.title.trim(),
          description: values.description.trim(),
          monthlyRentVnd: Number(values.monthlyRentVnd),
          sizeM2: Number(values.sizeM2),
          address: values.address.trim(),
          latitude: values.latitude,
          longitude: values.longitude,
          contact: values.contact.trim(),
          imageKeys: keys, roomType: roomType || undefined, draftId: draftId || undefined,
          amenityIds: values.amenityIds,
        }
        const result = await landlordService.createListing(accessToken, payload)
        setSubmittedResult(result)
      } else if (initialListing) {
        const patch: ListingPatch = {}
        const nextAreaId = Number(values.areaId)
        const nextRent = Number(values.monthlyRentVnd)
        const nextSize = Number(values.sizeM2)

        if (nextAreaId !== Number(initialListing.area?.id ?? 0)) patch.areaId = nextAreaId
        if (values.title.trim() !== initialListing.title) patch.title = values.title.trim()
        if (values.description.trim() !== initialListing.description) {
          patch.description = values.description.trim()
        }
        if (nextRent !== Number(initialListing.monthlyRentVnd)) patch.monthlyRentVnd = nextRent
        if (nextSize !== Number(initialListing.sizeM2)) patch.sizeM2 = nextSize
        if (values.address.trim() !== initialListing.address) patch.address = values.address.trim()

        const origLat = initialListing.latitude !== null ? Number(initialListing.latitude) : null
        const origLng = initialListing.longitude !== null ? Number(initialListing.longitude) : null
        if (values.latitude !== origLat || values.longitude !== origLng) {
          patch.latitude = values.latitude
          patch.longitude = values.longitude
        }
        if (values.contact.trim() !== (initialListing.contact ?? '')) {
          patch.contact = values.contact.trim()
        }
        if (roomType && roomType !== initialListing.roomType) patch.roomType = roomType
        if (JSON.stringify(keys) !== JSON.stringify(initialListing.imageKeys ?? initialListing.images)) {
          patch.imageKeys = keys
        }
        const origAmenities = initialListing.amenities?.map((a) => Number(a.id)) ?? []
        if (JSON.stringify(values.amenityIds) !== JSON.stringify(origAmenities)) {
          patch.amenityIds = values.amenityIds
        }

        if (Object.keys(patch).length === 0) {
          setSubmitError('Bạn chưa thay đổi thông tin nào so với phiên bản hiện tại.')
          setSubmitting(false)
          return
        }

        const result = await landlordService.updateOwnListing(accessToken, initialListing.id, patch)
        setSubmittedResult(result)
      }
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        setSubmitError(
          error.isUnavailable
            ? 'Hệ thống lưu tin tạm thời gián đoạn. Vui lòng thử lại sau ít phút.'
            : error.message,
        )
      } else {
        setSubmitError('Không thể gửi tin đăng. Vui lòng thử lại.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedResult) {
    return (
      <div className="rounded-[18px] border border-[#E2E8F0]/75 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[20px] font-extrabold text-[#0F172A]">
              {mode === 'create' ? 'Đã gửi tin đăng chờ kiểm duyệt' : 'Đã cập nhật tin đăng'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#475569]">
              Mã tin: <strong className="font-mono">#{submittedResult.id}</strong> · Phiên bản{' '}
              <strong>v{submittedResult.version}</strong> · Trạng thái:{' '}
              <strong>
                {submittedResult.status === ListingStatus.PendingReview
                  ? 'Chờ duyệt'
                  : submittedResult.status === ListingStatus.Approved
                    ? 'Đã duyệt'
                    : submittedResult.status}
              </strong>
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to={listingsListPath}
                className="inline-flex h-10 items-center rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
              >
                Về danh sách tin đăng
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Edit Mode Warnings */}
      {mode === 'edit' && initialListing?.status === ListingStatus.Approved ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[16px] border border-[#F59E0B]/30 bg-[#FEF3C7]/75 px-5 py-4 text-[13.5px] text-[#92400E]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Lưu ý khi chỉnh sửa tin đã duyệt</p>
            <p className="mt-0.5 leading-relaxed">
              Thay đổi <strong>Giá thuê</strong>, <strong>Địa chỉ</strong>, <strong>Hình ảnh</strong> hoặc{' '}
              <strong>Thông tin liên hệ</strong> sẽ đưa tin đăng sang phiên bản mới ở trạng thái chờ kiểm duyệt lại.
            </p>
          </div>
        </div>
      ) : null}

      {mode === 'edit' && rejectionReason ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[16px] border border-[#B91C1C]/25 bg-[#FEE2E2]/70 px-5 py-4 text-[13.5px] text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Lý do từ chối từ bộ phận kiểm duyệt</p>
            <p className="mt-0.5">{rejectionReason}</p>
          </div>
        </div>
      ) : null}

      {/* Stepper */}
      <nav
        ref={stepperTopRef}
        aria-label="Các bước đăng tin"
        className="scroll-mt-[96px] rounded-[18px] border border-[#E2E8F0]/75 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-5"
      >
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPS.map((item) => {
            const isCurrent = step === item.number
            const isCompleted = step > item.number
            return (
              <li key={item.number}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.number <= step) setStep(item.number)
                  }}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex h-full w-full items-center gap-2.5 rounded-[12px] border px-3 py-2.5 text-left transition-colors ${
                    isCurrent
                      ? 'border-[#2457D6]/35 bg-[#EFF6FF] text-[#2457D6]'
                      : isCompleted
                        ? 'border-[#0F766E]/20 bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF6FF]/60'
                        : 'border-transparent bg-[#F8FAFC] text-[#94A3B8]'
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                      isCurrent
                        ? 'bg-[#2457D6] text-white'
                        : isCompleted
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.number}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] font-semibold uppercase tracking-[0.04em] opacity-75">
                      Bước {item.number}
                    </span>
                    <span className="block truncate text-[13px] font-semibold">{item.title}</span>
                  </div>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Form Body */}
      <div className="rounded-[18px] border border-[#E2E8F0]/75 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-7">
        {/* Step 1: Thông tin cơ bản */}
        {mode === 'create' && !previewMode && (
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-blue-50 p-3 text-sm">
            <select aria-label="Bản nháp" disabled={submitting} value={draftId} onChange={event => loadDraft(event.target.value)} className="max-w-56 rounded-lg bg-white p-2">
              <option value="">Tin mới</option>
              {drafts.map(row => <option key={row.id} value={row.id}>{row.input.title || 'Nháp #' + row.id}</option>)}
            </select>
            <button type="button" disabled={submitting} className="font-semibold text-blue-700" onClick={saveDraft}>Lưu nháp</button>
            {draftId && <button type="button" disabled={submitting} className="text-red-700" onClick={deleteDraft}>Xóa nháp</button>}
            <span role="status">{notice}</span>
          </div>
        )}
        {step === 1 ? (
          <div className="space-y-5">
            <h2 className="text-[18px] font-bold text-[#0F172A]">Bước 1: Thông tin cơ bản</h2>
            <label className="block text-sm font-medium">Loại phòng
              <select value={roomType} className="mt-2 block w-full rounded-xl border border-slate-200 p-3" onChange={e => setRoomType(e.target.value)}>
                <option value="" disabled>Chọn loại phòng</option>
                <option value="room">Phòng trọ sinh viên</option><option value="studio">Studio</option>
                <option value="apartment">Chung cư mini</option><option value="shared">Phòng ở ghép</option>
              </select>
            </label>

            <div>
              <label htmlFor="listing-title" className="block text-[13px] font-semibold text-[#0F172A]">
                Tiêu đề tin đăng <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="listing-title"
                type="text"
                value={values.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Ví dụ: Phòng trọ sáng thoáng có gác gần ĐH Bách Khoa"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
              />
              {errors.title ? (
                <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">{errors.title}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="listing-description"
                className="block text-[13px] font-semibold text-[#0F172A]"
              >
                Mô tả phòng <span className="text-[#B91C1C]">*</span>
              </label>
              <textarea
                id="listing-description"
                rows={4}
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Mô tả không gian phòng, giờ giấc, chi phí điện nước, chỗ để xe..."
                className="mt-1.5 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
              />
              {errors.description ? (
                <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">
                  {errors.description}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-rent"
                  className="block text-[13px] font-semibold text-[#0F172A]"
                >
                  Giá thuê mỗi tháng <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="listing-rent"
                    type="text"
                    inputMode="numeric"
                    value={formatThousandsVnd(values.monthlyRentVnd)}
                    onChange={(e) => {
                      const rawDigits = e.target.value.replace(/\D/g, '')
                      updateField('monthlyRentVnd', rawDigits)
                    }}
                    placeholder="Ví dụ: 3.500.000"
                    className="h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] pl-4 pr-24 text-[14px] font-medium text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[#64748B]">
                    VNĐ/tháng
                  </span>
                </div>
                {errors.monthlyRentVnd ? (
                  <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">
                    {errors.monthlyRentVnd}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="listing-size"
                  className="block text-[13px] font-semibold text-[#0F172A]"
                >
                  Diện tích <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="listing-size"
                    type="number"
                    min={1}
                    step={0.5}
                    value={values.sizeM2}
                    onChange={(e) => updateField('sizeM2', e.target.value)}
                    placeholder="Ví dụ: 25"
                    className="h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] pl-4 pr-12 text-[14px] font-medium text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[#64748B]">
                    m²
                  </span>
                </div>
                {errors.sizeM2 ? (
                  <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">{errors.sizeM2}</p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="listing-contact"
                className="block text-[13px] font-semibold text-[#0F172A]"
              >
                Thông tin liên hệ chủ trọ <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="listing-contact"
                type="text"
                value={values.contact}
                onChange={(e) => updateField('contact', e.target.value)}
                placeholder="Số điện thoại hoặc thông tin liên hệ (được mã hóa bảo vệ)"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
              />
              {errors.contact ? (
                <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">{errors.contact}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Step 2: Địa chỉ & vị trí */}
        {step === 2 ? (
          <div className="space-y-5">
            <h2 className="text-[18px] font-bold text-[#0F172A]">Bước 2: Địa chỉ và vị trí</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-area"
                  className="block text-[13px] font-semibold text-[#0F172A]"
                >
                  Khu vực <span className="text-[#B91C1C]">*</span>
                </label>
                {availableAreas.length > 0 ? (
                  <select
                    id="listing-area"
                    value={values.areaId}
                    onChange={(e) => updateField('areaId', e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
                  >
                    <option value="">Chọn khu vực</option>
                    {availableAreas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      id="listing-area"
                      type="number"
                      min={1}
                      step={1}
                      value={values.areaId}
                      onChange={(e) => updateField('areaId', e.target.value)}
                      placeholder="Nhập mã khu vực (>= 1)"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
                    />
                    <p className="mt-1.5 text-[12px] text-[#64748B]">
                      Chưa tải được danh mục. Bạn có thể nhập mã khu vực đã biết.
                    </p>
                  </>
                )}
                {errors.areaId ? (
                  <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">{errors.areaId}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="listing-address"
                  className="block text-[13px] font-semibold text-[#0F172A]"
                >
                  Địa chỉ chi tiết <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="listing-address"
                  type="text"
                  value={values.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Số nhà, tên đường, phường/xã..."
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
                />
                {errors.address ? (
                  <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">
                    {errors.address}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-[13px] font-semibold text-[#0F172A]">
                Ghim vị trí trên bản đồ
              </span>
              <LocationPickerMap
                latitude={values.latitude}
                longitude={values.longitude}
                onChange={({ latitude, longitude }) => {
                  setValues((prev) => ({ ...prev, latitude, longitude }))
                }}
              />
            </div>
          </div>
        ) : null}

        {/* Step 3: Tiện ích & hình ảnh */}
        {step === 3 ? (
          <div className="space-y-6">
            <h2 className="text-[18px] font-bold text-[#0F172A]">Bước 3: Tiện ích và hình ảnh</h2>

            <div>
              <h3 className="text-[14px] font-semibold text-[#0F172A]">Tiện ích phòng</h3>
              {availableAmenities.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {availableAmenities.map((amenity) => {
                    const numericId = Number(amenity.id)
                    const active = values.amenityIds.includes(numericId)
                    return (
                      <button
                        key={amenity.id}
                        type="button"
                        onClick={() => toggleAmenity(numericId)}
                        className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#2457D6] text-white'
                            : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2457D6]'
                        }`}
                      >
                        {amenity.name}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-2 rounded-[12px] bg-[#F8FAFC] px-4 py-3 text-[13.5px] text-[#64748B]">
                  Danh mục chọn tiện ích hiện chưa khả dụng. Tin đăng vẫn có thể tiếp tục không cần tiện ích.
                </p>
              )}
            </div>

            <div>
              <h3 className="text-[14px] font-semibold text-[#0F172A]">Hình ảnh phòng</h3>

              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(false)
                  appendFiles(e.dataTransfer.files)
                }}
                className={`mt-2.5 flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed px-6 py-8 text-center transition-colors ${
                  dragOver
                    ? 'border-[#2457D6] bg-[#EFF6FF]/60'
                    : 'border-[#CBD5E1] bg-[#F8FAFC]'
                }`}
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                  <ImagePlus className="h-5 w-5" />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-[#0F172A]">
                  Kéo thả ảnh vào đây hoặc chọn từ máy của bạn
                </p>
                <p className="mt-1 text-[12.5px] text-[#64748B]">
                  Xem trước, sắp xếp thứ tự hoặc xóa ảnh trước khi tải lên.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => appendFiles(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex h-9 items-center rounded-[10px] bg-white px-4 text-[13px] font-semibold text-[#2457D6] shadow-xs hover:bg-[#EFF6FF]"
                >
                  Chọn ảnh xem trước
                </button>
              </div>

              {localImages.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  <p className="rounded-[10px] bg-[#FEF3C7] px-3.5 py-2.5 text-[12.5px] text-[#92400E]">
                    Ảnh tải lên khi lưu nháp hoặc gửi tin. Dùng JPEG, PNG hoặc WebP, tối đa 5 MiB mỗi ảnh.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {localImages.map((img, index) => (
                      <div
                        key={img.id}
                        className="overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white"
                      >
                        <img
                          src={img.previewUrl}
                          alt={img.name}
                          className="aspect-[16/10] w-full object-cover"
                        />
                        <div className="flex items-center justify-between gap-1 px-2.5 py-2">
                          <span className="truncate text-[11.5px] font-medium text-[#64748B]">
                            #{index + 1} · {img.name}
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveLocalImage(index, -1)}
                              aria-label="Di chuyển ảnh lên"
                              className="rounded p-1 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={index === localImages.length - 1}
                              onClick={() => moveLocalImage(index, 1)}
                              aria-label="Di chuyển ảnh xuống"
                              className="rounded p-1 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeLocalImage(img.id)}
                              aria-label="Xóa ảnh"
                              className="rounded p-1 text-[#B91C1C] hover:bg-[#FEE2E2]/60"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {values.existingImageKeys.length > 0 ? (
                <div className="mt-4 space-y-2">
                  <p className="text-[12.5px] font-semibold text-[#475569]">
                    Ảnh hiện có của tin đăng ({values.existingImageKeys.length})
                  </p>
                  <div className="space-y-2">
                    {values.existingImageKeys.map((key, index) => {
                      const url = resolveRenderableImageUrl(key)
                      return (
                        <div
                          key={`${key}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-[10px] bg-[#F8FAFC] px-3 py-2"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {url ? (
                              <img src={url} alt="" className="h-10 w-14 rounded object-cover" />
                            ) : null}
                            <span className="truncate text-[13px] font-medium text-[#0F172A]">
                              #{index + 1} · {key}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveExistingKey(index, -1)}
                              className="rounded p-1 text-[#475569] hover:bg-white disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={index === values.existingImageKeys.length - 1}
                              onClick={() => moveExistingKey(index, 1)}
                              className="rounded p-1 text-[#475569] hover:bg-white disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeExistingKey(index)}
                              className="rounded p-1 text-[#B91C1C] hover:bg-[#FEE2E2]/60"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Step 4: Xem lại & gửi duyệt */}
        {step === 4 ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold text-[#0F172A]">Bước 4: Xem lại và gửi duyệt</h2>
              <span
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                  hasAllRequiredFields
                    ? 'bg-[#CCFBF1] text-[#0F766E]'
                    : 'bg-[#FEE2E2] text-[#B91C1C]'
                }`}
              >
                {hasAllRequiredFields ? 'Đủ thông tin bắt buộc' : 'Còn thiếu trường bắt buộc'}
              </span>
            </div>

            {/* Preview from user input */}
            <div className="space-y-4 rounded-[16px] bg-[#F8FAFC] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[19px] font-extrabold text-[#0F172A]">
                    {values.title.trim() || 'Chưa nhập tiêu đề'}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-[#64748B]">
                    <MapPin className="h-4 w-4 text-[#2457D6]" />
                    <span>
                      {selectedAreaName} · {values.address.trim() || 'Chưa nhập địa chỉ'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3 text-[12.5px] font-semibold text-[#2457D6] hover:bg-[#EFF6FF]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-5 border-y border-[#E2E8F0] py-3 text-[14px]">
                <span>
                  Giá thuê:{' '}
                  <strong className="text-[#2457D6]">
                    {values.monthlyRentVnd ? formatRentVnd(values.monthlyRentVnd) : 'Chưa nhập'}
                  </strong>
                </span>
                <span>
                  Diện tích: <strong>{values.sizeM2 ? formatSizeM2(values.sizeM2) : 'Chưa nhập'}</strong>
                </span>
                <span>
                  Liên hệ: <strong>{values.contact.trim() || 'Chưa nhập'}</strong>
                </span>
              </div>

              <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#334155]">
                {values.description.trim() || 'Chưa nhập mô tả phòng.'}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#64748B]">
                <span>
                  Tọa độ bản đồ:{' '}
                  {values.latitude !== null && values.longitude !== null
                    ? `${values.latitude.toFixed(6)}, ${values.longitude.toFixed(6)}`
                    : 'Chưa gắn ghim'}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-[12.5px] font-semibold text-[#2457D6] hover:underline"
                >
                  Chỉnh vị trí &amp; địa chỉ
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#64748B]">
                <span>
                  Ảnh xem trước: {localImages.length} tệp · Ảnh sẵn có: {values.existingImageKeys.length} · Tiện ích đã chọn: {values.amenityIds.length}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-[12.5px] font-semibold text-[#2457D6] hover:underline"
                >
                  Chỉnh tiện ích &amp; ảnh
                </button>
              </div>
            </div>

            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[12px] bg-[#FEE2E2] px-4 py-3 text-[13.5px] text-[#B91C1C]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Step Navigation Footer */}
        <div className="mt-7 flex items-center justify-between border-t border-[#F1F5F9] pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#F1F5F9] px-4 text-[14px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại</span>
            </button>
          ) : (
            <Link
              to={listingsListPath}
              className="inline-flex h-11 items-center rounded-[10px] bg-[#F1F5F9] px-4 text-[14px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              Hủy
            </Link>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
            >
              <span>Tiếp tục</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#2457D6] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D46B3] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang gửi...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>{mode === 'create' ? 'Gửi kiểm duyệt' : 'Lưu thay đổi'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
