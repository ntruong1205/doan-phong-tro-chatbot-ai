import { KeyRound, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { PortalContentCard, PortalPageHeader } from '../../components/student/PortalPrimitives'
import { useAuth } from '../../hooks/useAuth'
import { getRoleLabel } from '../../utils/authHelpers'

export function LandlordProfilePage() {
  const { user, email } = useAuth()

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Hồ sơ cá nhân"
        description="Thông tin tài khoản và lưu ý bảo mật dành cho tài khoản chủ trọ của bạn."
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
        <PortalContentCard title="Thông tin tài khoản" className="h-full">
          <dl className="space-y-3">
            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div className="min-w-0">
                <dt className="text-[12px] font-semibold text-[#64748B]">Email đăng nhập</dt>
                <dd className="mt-0.5 truncate text-[14.5px] font-semibold text-[#0F172A]">
                  {email ?? 'Chưa có thông tin email'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div>
                <dt className="text-[12px] font-semibold text-[#64748B]">Vai trò tài khoản</dt>
                <dd className="mt-0.5 text-[14.5px] font-semibold text-[#0F172A]">
                  {user ? getRoleLabel(user.role) : 'Chủ trọ'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div>
                <dt className="text-[12px] font-semibold text-[#64748B]">Trạng thái tài khoản</dt>
                <dd className="mt-0.5 text-[14.5px] font-semibold text-[#0F766E]">
                  {user ? 'Đang hoạt động' : 'Chế độ xem trước giao diện'}
                </dd>
              </div>
            </div>
          </dl>
        </PortalContentCard>

        <PortalContentCard title="Bảo mật tài khoản" className="h-full">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
              <div>
                <p className="text-[14.5px] font-semibold leading-[1.4] text-[#0F172A]">
                  Bảo vệ tài khoản chủ trọ
                </p>
                <p className="mt-1 text-[14px] leading-[1.6] text-[#64748B]">
                  Thông tin liên hệ trên từng tin đăng được bảo vệ riêng tư. Không chia sẻ mật khẩu và nhớ đăng xuất khi dùng thiết bị công cộng.
                </p>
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
