import { KeyRound, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { AdminPreviewBanner } from '../../components/admin/AdminUiPrimitives'
import { PortalContentCard, PortalPageHeader } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import { useAuth } from '../../hooks/useAuth'
import { getRoleLabel } from '../../utils/authHelpers'
import { resolvePortalBasePath } from '../../utils/portalPaths'

export function AdminProfilePage() {
  const { user, email } = useAuth()
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const displayEmail = activePreview ? activePreview.profile.email : email ?? 'Chưa có thông tin email'
  const displayRole = activePreview
    ? activePreview.profile.roleLabel
    : user
      ? getRoleLabel(user.role)
      : 'Quản trị viên'

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Hồ sơ cá nhân"
        description="Thông tin tài khoản và lưu ý bảo mật dành cho tài khoản quản trị viên."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} />

      <div className="grid gap-5 lg:grid-cols-2 lg:items-stretch">
        <PortalContentCard compact title="Thông tin tài khoản" className="h-full">
          <dl className="space-y-3">
            {activePreview ? (
              <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
                <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
                <div className="min-w-0">
                  <dt className="text-[12px] font-semibold text-[#64748B]">Họ và tên</dt>
                  <dd className="mt-0.5 truncate text-[14.5px] font-semibold text-[#0F172A]">
                    {activePreview.profile.fullName}
                  </dd>
                </div>
              </div>
            ) : null}

            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div className="min-w-0">
                <dt className="text-[12px] font-semibold text-[#64748B]">Email đăng nhập</dt>
                <dd className="mt-0.5 truncate text-[14.5px] font-semibold text-[#0F172A]">
                  {displayEmail}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div>
                <dt className="text-[12px] font-semibold text-[#64748B]">Vai trò tài khoản</dt>
                <dd className="mt-0.5 text-[14.5px] font-semibold text-[#0F172A]">{displayRole}</dd>
                {activePreview ? (
                  <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                    {activePreview.profile.department}
                  </p>
                ) : null}
              </div>
            </div>
          </dl>
        </PortalContentCard>

        <PortalContentCard compact title="Bảo mật tài khoản" className="h-full">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div>
                <p className="text-[14.5px] font-semibold leading-[1.4] text-[#0F172A]">
                  Bảo vệ quyền quản trị hệ thống
                </p>
                <p className="mt-1 text-[14px] leading-[1.6] text-[#64748B]">
                  Mọi quyết định kiểm duyệt và xử lý vi phạm đều được ghi nhận trách nhiệm. Hãy đăng xuất ngay khi rời khỏi thiết bị dùng chung.
                </p>
                {activePreview ? (
                  <p className="mt-2 text-[12.5px] font-medium text-[#475569]">
                    Phiên đăng nhập gần nhất (minh họa): {activePreview.profile.lastLoginAt}
                  </p>
                ) : null}
              </div>
            </div>

            <p className="rounded-[12px] bg-[#EFF6FF]/75 px-4 py-3 text-[13.5px] leading-[1.55] text-[#1E3A8A]">
              Chức năng cập nhật thông tin cá nhân và đổi mật khẩu hiện chưa khả dụng.
            </p>
          </div>
        </PortalContentCard>
      </div>
    </div>
  )
}
