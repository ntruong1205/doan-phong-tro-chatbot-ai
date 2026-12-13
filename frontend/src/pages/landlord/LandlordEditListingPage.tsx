import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ListingFormStepper } from '../../components/landlord/ListingFormStepper'
import { PortalPageHeader, PortalStatusBlock } from '../../components/student/PortalPrimitives'
import { useAuth } from '../../hooks/useAuth'
import { ApiClientError } from '../../services/apiClient'
import { landlordService } from '../../services/landlordService'
import type { Listing } from '../../types/api'
import { resolvePortalBasePath } from '../../utils/portalPaths'

interface EditSnapshot {
  id: string
  listing: Listing | null
  status: 'ready' | 'error' | 'unavailable'
}

export function LandlordEditListingPage() {
  const { id } = useParams<{ id: string }>()
  const { accessToken } = useAuth()
  const location = useLocation()

  const basePath = resolvePortalBasePath(location.pathname, 'landlord')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const listPath = `${basePath}/listings`

  const [snapshot, setSnapshot] = useState<EditSnapshot | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (isPreview || !accessToken || !id) return undefined
    const controller = new AbortController()

    landlordService
      .getOwnListing(accessToken, id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setSnapshot({ id, listing: data, status: 'ready' })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiClientError && error.isUnavailable) {
          setSnapshot({ id, listing: null, status: 'unavailable' })
          return
        }
        setSnapshot({ id, listing: null, status: 'error' })
      })

    return () => controller.abort()
  }, [accessToken, id, isPreview, tick])

  if (isPreview) {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          title="Chỉnh sửa tin đăng"
          description="Cập nhật thông tin phòng trọ. Các thay đổi quan trọng trên tin đã duyệt sẽ yêu cầu kiểm duyệt lại."
        />
        <ListingFormStepper mode="edit" listingsListPath={listPath} previewMode />
      </div>
    )
  }

  const loadState: 'loading' | 'ready' | 'error' | 'unavailable' = !id
    ? 'error'
    : !snapshot || snapshot.id !== id
      ? 'loading'
      : snapshot.status

  const listing = snapshot && snapshot.id === id ? snapshot.listing : null

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Chỉnh sửa tin đăng"
        description={
          listing
            ? `Đang chỉnh sửa tin #${listing.id} (phiên bản v${listing.version}).`
            : 'Cập nhật thông tin chi tiết cho tin đăng thuộc quyền sở hữu của bạn.'
        }
      />

      {loadState === 'loading' ? (
        <PortalStatusBlock
          state="loading"
          title="Đang tải dữ liệu tin đăng"
          description="Vui lòng chờ trong giây lát."
        />
      ) : null}

      {loadState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Hệ thống chỉnh sửa tin tạm thời gián đoạn"
          description="Không thể tải thông tin tin đăng vào lúc này."
          action={
            <Link
              to={listPath}
              className="inline-flex h-10 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6]"
            >
              Về danh sách tin
            </Link>
          }
        />
      ) : null}

      {loadState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Không tìm thấy tin đăng thuộc quyền của bạn"
          description="Tin đăng không tồn tại hoặc không thuộc tài khoản hiện tại."
          onRetry={() => setTick((prev) => prev + 1)}
          action={
            <Link
              to={listPath}
              className="inline-flex h-10 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6]"
            >
              Về danh sách tin
            </Link>
          }
        />
      ) : null}

      {loadState === 'ready' && listing ? (
        <ListingFormStepper
          mode="edit"
          initialListing={listing}
          listingsListPath={listPath}
        />
      ) : null}
    </div>
  )
}
