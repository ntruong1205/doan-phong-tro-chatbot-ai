import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  BedDouble,
  Check,
  Eye,
  MapPin,
  Maximize2,
  Phone,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import { useLocation } from 'react-router-dom'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminPagination,
  AdminPreviewBanner,
} from '../../components/admin/AdminUiPrimitives'
import { ReasonActionModal } from '../../components/admin/ReasonActionModal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { RoomMap } from '../../components/map/RoomMap'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import { useAuth } from '../../hooks/useAuth'
import { adminService } from '../../services/adminService'
import type { PendingModerationListing } from '../../services/adminService'
import { ApiClientError } from '../../services/apiClient'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'
import { parseListingCoordinates } from '../../utils/listingFilters'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const PAGE_SIZE = 4

export function AdminModerationPage() {
  const { accessToken } = useAuth()
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [previewItems, setPreviewItems] = useState<PendingModerationListing[]>(
    () => activePreview?.pendingModeration ?? [],
  )
  const [apiItems, setApiItems] = useState<PendingModerationListing[]>([])
  const [loadState, setLoadState] = useState<PortalBlockState | 'ready'>('loading')
  const [reloadTick, setReloadTick] = useState(0)

  const [keyword, setKeyword] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [sortOrder, setSortOrder] = useState<'default' | 'price_asc' | 'price_desc'>('default')
  const [page, setPage] = useState(1)

  const [selectedItem, setSelectedItem] = useState<PendingModerationListing | null>(null)
  const [approveTarget, setApproveTarget] = useState<PendingModerationListing | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PendingModerationListing | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionNotice, setActionNotice] = useState<string | null>(null)
  const [submittingAction, setSubmittingAction] = useState(false)

  useEffect(() => {
    if (activePreview || !accessToken) return undefined
    const controller = new AbortController()
    adminService
      .getPendingModeration(accessToken, controller.signal)
      .then((rows) => {
        if (controller.signal.aborted) return
        setApiItems(rows)
        setLoadState(rows.length > 0 ? 'ready' : 'empty')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiClientError && error.isUnavailable) {
          setLoadState('unavailable')
          return
        }
        setLoadState('error')
      })
    return () => controller.abort()
  }, [accessToken, activePreview, reloadTick])

  const items = activePreview ? previewItems : apiItems

  const areas = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of items) {
      if (item.area) map.set(item.area.id, item.area.name)
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [items])

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase()
    const base = items.filter((item) => {
      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.address.toLowerCase().includes(query)
      ) {
        return false
      }
      if (areaFilter && item.area?.id !== areaFilter) return false
      return true
    })
    if (sortOrder === 'price_asc') {
      return [...base].sort((a, b) => Number(a.monthlyRentVnd) - Number(b.monthlyRentVnd))
    }
    if (sortOrder === 'price_desc') {
      return [...base].sort((a, b) => Number(b.monthlyRentVnd) - Number(a.monthlyRentVnd))
    }
    return base
  }, [items, keyword, areaFilter, sortOrder])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' = activePreview
    ? filtered.length > 0
      ? 'ready'
      : 'empty'
    : !accessToken
      ? 'unavailable'
      : loadState === 'ready' && filtered.length === 0
        ? 'empty'
        : loadState

  const handleConfirmApprove = async () => {
    if (!approveTarget || submittingAction) return
    const target = approveTarget
    setApproveTarget(null)
    setActionError(null)
    setActionNotice(null)

    if (activePreview) {
      if (parseListingCoordinates(target) === null) {
        setActionError('Tin đăng chưa có tọa độ vị trí trên bản đồ nên chưa đủ điều kiện phê duyệt.')
        return
      }
      setPreviewItems((prev) =>
        prev.filter((row) => row.id !== target.id || row.version !== target.version),
      )
      if (selectedItem?.id === target.id) setSelectedItem(null)
      setActionNotice(`Đã mô phỏng phê duyệt tin "${target.title}".`)
      return
    }

    if (!accessToken) return
    if (!target.versionId) {
      setActionError(
        'Máy chủ chưa cung cấp mã phiên bản kiểm duyệt (versionId), chưa thể thực hiện phê duyệt.',
      )
      return
    }

    setSubmittingAction(true)
    try {
      await adminService.approveListingVersion(accessToken, target.versionId)
      setApiItems((prev) =>
        prev.filter((row) => row.id !== target.id || row.version !== target.version),
      )
      if (selectedItem?.id === target.id) setSelectedItem(null)
      setActionNotice(`Đã phê duyệt tin "${target.title}".`)
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.code === 'LOCATION_REQUIRED') {
          setActionError('Tin đăng chưa có tọa độ vị trí trên bản đồ nên chưa đủ điều kiện phê duyệt.')
        } else if (error.code === 'VERSION_NOT_PENDING') {
          setActionError('Phiên bản tin này không còn ở trạng thái chờ duyệt.')
        } else {
          setActionError(error.message)
        }
      } else {
        setActionError('Không thể phê duyệt tin đăng. Vui lòng thử lại.')
      }
    } finally {
      setSubmittingAction(false)
    }
  }

  const handleSubmitReject = async (reason: string) => {
    if (!rejectTarget || submittingAction) return
    const target = rejectTarget
    setRejectTarget(null)
    setActionError(null)
    setActionNotice(null)

    if (activePreview) {
      setPreviewItems((prev) =>
        prev.filter((row) => row.id !== target.id || row.version !== target.version),
      )
      if (selectedItem?.id === target.id) setSelectedItem(null)
      setActionNotice(`Đã mô phỏng từ chối tin "${target.title}" với lý do: ${reason}`)
      return
    }

    if (!accessToken) return
    if (!target.versionId) {
      setActionError(
        'Máy chủ chưa cung cấp mã phiên bản kiểm duyệt (versionId), chưa thể gửi quyết định từ chối.',
      )
      return
    }

    setSubmittingAction(true)
    try {
      await adminService.rejectListingVersion(accessToken, target.versionId, reason)
      setApiItems((prev) =>
        prev.filter((row) => row.id !== target.id || row.version !== target.version),
      )
      if (selectedItem?.id === target.id) setSelectedItem(null)
      setActionNotice(`Đã từ chối tin "${target.title}".`)
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        setActionError(error.message)
      } else {
        setActionError('Không thể từ chối tin đăng. Vui lòng thử lại.')
      }
    } finally {
      setSubmittingAction(false)
    }
  }

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Kiểm duyệt tin đăng"
        description="Rà soát nội dung, vị trí bản đồ và phê duyệt hoặc từ chối kèm lý do cho các phiên bản chờ duyệt."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} />

      {actionError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[14px] bg-[#FEE2E2] px-4 py-3 text-[13.5px] text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      ) : null}

      {actionNotice ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-[14px] bg-[#CCFBF1] px-4 py-3 text-[13.5px] font-medium text-[#0F766E]"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      ) : null}

      <PortalContentCard compact>
        <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="Tìm theo tiêu đề hoặc địa chỉ phòng..."
              aria-label="Tìm tin chờ kiểm duyệt"
              className={`${ADMIN_INPUT_CLASS} pl-10 pr-3`}
            />
          </div>

          <select
            aria-label="Lọc theo khu vực"
            value={areaFilter}
            onChange={(e) => {
              setAreaFilter(e.target.value)
              setPage(1)
            }}
            disabled={areas.length === 0}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="">{areas.length > 0 ? 'Khu vực: Tất cả' : 'Chưa có khu vực'}</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sắp xếp hàng đợi"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="default">Sắp xếp: Thời gian gửi</option>
            <option value="price_asc">Giá: Thấp đến cao</option>
            <option value="price_desc">Giá: Cao đến thấp</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'loading' ? (
        <div className="space-y-4">
          {[0, 1, 2].map((s) => (
            <div key={s} className="h-28 animate-pulse rounded-[18px] bg-white" />
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <PortalContentCard compact>
          <div className="divide-y divide-[#F1F5F9]">
            {pagedItems.map((item) => {
              const imgUrl = resolveRenderableImageUrl(item.images[0])
              const hasCoords = parseListingCoordinates(item) !== null
              const missingVersionId = !activePreview && !item.versionId
              return (
                <article
                  key={`${item.id}-${item.version}`}
                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-[12px] bg-[#EFF6FF]">
                      {imgUrl ? (
                        <img src={imgUrl} alt={item.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#2457D6]">
                          <BedDouble className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                        <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-bold text-[#B45309]">
                          Chờ duyệt · v{item.version}
                        </span>
                        {!hasCoords ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-0.5 font-semibold text-[#B91C1C]">
                            <AlertTriangle className="h-3 w-3" />
                            Thiếu tọa độ vị trí
                          </span>
                        ) : null}
                        {missingVersionId ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-semibold text-[#475569]">
                            Thiếu mã phiên bản
                          </span>
                        ) : null}
                        {item.submittedAt ? (
                          <span className="text-[#64748B]">Gửi lúc {item.submittedAt}</span>
                        ) : null}
                      </div>

                      <h2 className="mt-1.5 truncate text-[16px] font-bold text-[#0F172A]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-[13.5px] text-[#64748B]">
                        <strong className="text-[#2457D6]">{formatRentVnd(item.monthlyRentVnd)}</strong> ·{' '}
                        {formatSizeM2(item.sizeM2)} · {item.area?.name || item.address}
                      </p>
                      {item.ownerName ? (
                        <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                          Chủ trọ: <span className="font-medium text-[#334155]">{item.ownerName}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Xem chi tiết</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setApproveTarget(item)}
                      disabled={missingVersionId}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[#0F766E] px-3.5 text-[13px] font-semibold text-white hover:bg-[#0D5F59] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Phê duyệt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectTarget(item)}
                      disabled={missingVersionId}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[#FEE2E2] px-3.5 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FECACA] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Từ chối</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          <AdminPagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </PortalContentCard>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Không có tin đăng nào chờ kiểm duyệt"
          description="Tất cả phiên bản tin đăng hiện đã được xử lý hoặc không khớp bộ lọc."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Hàng đợi kiểm duyệt tạm thời chưa khả dụng"
          description="Không thể kết nối tới dịch vụ kiểm duyệt vào lúc này."
        />
      ) : null}

      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải hàng đợi kiểm duyệt"
          description="Vui lòng thử lại sau ít phút."
          onRetry={() => {
            setLoadState('loading')
            setReloadTick((t) => t + 1)
          }}
        />
      ) : null}

      {/* Detail Inspection Modal */}
      {selectedItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết tin chờ kiểm duyệt"
        >
          <div className="max-h-[90vh] w-full max-w-[760px] overflow-y-auto rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.24)] sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11.5px] font-bold text-[#B45309]">
                    Chờ duyệt · Phiên bản v{selectedItem.version}
                  </span>
                  {selectedItem.version > 1 ? (
                    <span className="text-[12px] font-medium text-[#64748B]">
                      (Phiên bản cập nhật từ tin đã có)
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2 text-[20px] font-extrabold text-[#0F172A]">
                  {selectedItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Đóng chi tiết"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {selectedItem.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedItem.images.map((img, idx) => {
                    const url = resolveRenderableImageUrl(img)
                    if (!url) return null
                    return (
                      <div key={`${img}-${idx}`} className="h-32 overflow-hidden rounded-[12px] bg-[#EFF6FF]">
                        <img src={url} alt={`${selectedItem.title} - ảnh ${idx + 1}`} className="h-full w-full object-cover" />
                      </div>
                    )
                  })}
                </div>
              ) : null}

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
                <span>
                  Giá thuê: <strong className="text-[#2457D6]">{formatRentVnd(selectedItem.monthlyRentVnd)}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Maximize2 className="h-4 w-4 text-[#64748B]" />
                  <strong>{formatSizeM2(selectedItem.sizeM2)}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-[#2457D6]" />
                  <span>{selectedItem.area?.name ? `${selectedItem.area.name} · ${selectedItem.address}` : selectedItem.address}</span>
                </span>
                {selectedItem.ownerName ? (
                  <span className="inline-flex items-center gap-1">
                    <UserRound className="h-4 w-4 text-[#64748B]" />
                    <span>{selectedItem.ownerName}</span>
                  </span>
                ) : null}
                {selectedItem.contact ? (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-4 w-4 text-[#64748B]" />
                    <span>{selectedItem.contact}</span>
                  </span>
                ) : null}
              </div>

              {selectedItem.changeSummary ? (
                <div className="rounded-[12px] bg-[#EFF6FF]/80 px-4 py-3 text-[13.5px] text-[#1E3A8A]">
                  <strong>Nội dung thay đổi:</strong> {selectedItem.changeSummary}
                </div>
              ) : null}

              <div>
                <h3 className="text-[14px] font-bold text-[#0F172A]">Mô tả phòng</h3>
                <p className="mt-1.5 whitespace-pre-line text-[14px] leading-relaxed text-[#334155]">
                  {selectedItem.description}
                </p>
              </div>

              {selectedItem.amenities && selectedItem.amenities.length > 0 ? (
                <div>
                  <h3 className="text-[14px] font-bold text-[#0F172A]">Tiện ích</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedItem.amenities.map((a) => (
                      <span key={a.id} className="rounded-full bg-[#F8FAFC] px-3 py-1 text-[12.5px] font-medium text-[#334155]">
                        {a.name}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <h3 className="mb-2 text-[14px] font-bold text-[#0F172A]">Vị trí trên bản đồ</h3>
                {parseListingCoordinates(selectedItem) ? (
                  <RoomMap
                    listings={[selectedItem]}
                    selectedId={selectedItem.id}
                    heightClass="h-[240px]"
                    showDetailLink={false}
                  />
                ) : (
                  <div className="rounded-[12px] bg-[#FEE2E2]/70 px-4 py-3 text-[13.5px] text-[#B91C1C]">
                    Tin đăng chưa có tọa độ vị trí. Theo quy tắc kiểm duyệt, không thể phê duyệt khi thiếu tọa độ.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-[#F1F5F9] pt-4">
              <button
                type="button"
                onClick={() => setRejectTarget(selectedItem)}
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#FEE2E2] px-4 text-[13.5px] font-semibold text-[#B91C1C] hover:bg-[#FECACA]"
              >
                <X className="h-4 w-4" />
                <span>Từ chối</span>
              </button>
              <button
                type="button"
                onClick={() => setApproveTarget(selectedItem)}
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#0F766E] px-5 text-[13.5px] font-semibold text-white hover:bg-[#0D5F59]"
              >
                <Check className="h-4 w-4" />
                <span>Phê duyệt tin</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(approveTarget)}
        title="Phê duyệt tin đăng này?"
        description={`Tin "${approveTarget?.title ?? ''}" (v${approveTarget?.version ?? 1}) sẽ chuyển sang trạng thái Đã duyệt và có thể hiển thị công khai.`}
        confirmLabel="Phê duyệt"
        onConfirm={handleConfirmApprove}
        onCancel={() => setApproveTarget(null)}
      />

      <ReasonActionModal
        open={Boolean(rejectTarget)}
        title="Từ chối tin đăng"
        targetLabel={rejectTarget?.title ?? ''}
        reasonLabel="Lý do từ chối"
        reasonPlaceholder="Nêu rõ thông tin chưa hợp lệ hoặc cần chủ trọ chỉnh sửa..."
        confirmTitle="Xác nhận từ chối tin đăng?"
        confirmDescription="Lý do từ chối sẽ được ghi nhận vào nhật ký kiểm duyệt."
        submitLabel="Từ chối tin"
        onSubmit={handleSubmitReject}
        onClose={() => setRejectTarget(null)}
      />
    </div>
  )
}
