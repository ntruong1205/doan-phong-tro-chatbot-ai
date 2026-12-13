import { PortalShell } from '../components/common/PortalShell'

export function NotFoundPage() {
  return (
    <PortalShell
      badge="404"
      title="Không tìm thấy trang"
      description="Trang bạn đang tìm kiếm không tồn tại hoặc đã được chuyển sang địa chỉ khác."
    />
  )
}
