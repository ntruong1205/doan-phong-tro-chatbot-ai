import { useLocation } from 'react-router-dom'
import { ListingFormStepper } from '../../components/landlord/ListingFormStepper'
import { PortalPageHeader } from '../../components/student/PortalPrimitives'
import { resolvePortalBasePath } from '../../utils/portalPaths'

export function LandlordCreateListingPage() {
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'landlord')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const listPath = `${basePath}/listings`

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Đăng tin phòng trọ mới"
        description="Hoàn thiện đầy đủ thông tin phòng qua 4 bước để gửi tới bộ phận kiểm duyệt."
      />

      <ListingFormStepper mode="create" listingsListPath={listPath} previewMode={isPreview} />
    </div>
  )
}
