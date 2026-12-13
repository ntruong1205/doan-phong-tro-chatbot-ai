import { useMemo, useState } from 'react'
import { Eye, Lock, Search, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminPagination,
  AdminPreviewBanner,
} from '../../components/admin/AdminUiPrimitives'
import { ReasonActionModal } from '../../components/admin/ReasonActionModal'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import { useAdminCollection } from '../../hooks/useAdminCollection'
import { adminService } from '../../services/adminService'
import type { AdminAccountStatus, AdminUserRecord } from '../../types/admin'
import { UserRole } from '../../types/api'
import { getRoleLabel } from '../../utils/authHelpers'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const ROLE_BADGE: Record<UserRole, string> = {
  student: 'bg-[#EFF6FF] text-[#2457D6]',
  landlord: 'bg-[#FEF3C7] text-[#B45309]',
  admin: 'bg-[#0F172A] text-white',
}

const PAGE_SIZE = 6
const EMPTY_USERS: AdminUserRecord[] = []

function getInitials(name: string | undefined, email: string): string {
  const source = (name || email).trim()
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function AdminUsersPage() {
  const location = useLocation()
  const targetId = new URLSearchParams(location.search).get('targetId')
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [previewUsers, setPreviewUsers] = useState<AdminUserRecord[]>(
    () => activePreview?.users ?? [],
  )
  const [previewNotice, setPreviewNotice] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AdminAccountStatus>('all')
  const [page, setPage] = useState(1)
  const [detailUser, setDetailUser] = useState<AdminUserRecord | null>(null)
  const [lockTarget, setLockTarget] = useState<AdminUserRecord | null>(null)

  const live = useAdminCollection(Boolean(activePreview), adminService.listUsers, EMPTY_USERS)
  const users = activePreview ? previewUsers : live.items

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return users.filter((u) => {
      if (targetId && u.id !== targetId) return false
      if (
        q &&
        !u.email.toLowerCase().includes(q) &&
        !u.id.toLowerCase().includes(q) &&
        !(u.fullName ?? '').toLowerCase().includes(q)
      ) {
        return false
      }
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      return true
    })
  }, [users, keyword, roleFilter, statusFilter, targetId])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedUsers = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' = !activePreview && live.status !== 'ready'
    ? live.status
    : filtered.length ? 'ready' : 'empty'

  const handleAccountLock = async (reason: string) => {
    if (!lockTarget) return
    const target = lockTarget
    const lock = target.status === 'active'
    if (!activePreview) {
      if (!live.accessToken) return
      await adminService.setAccountLock(live.accessToken, target.id, lock, reason)
      live.reload()
    } else {
      setPreviewUsers((prev) => prev.map((u) => u.id === target.id
        ? { ...u, status: lock ? 'locked' : 'active', lockReason: lock ? reason : undefined } : u))
    }
    setLockTarget(null)
    setPreviewNotice(`Đã ${lock ? 'khóa' : 'mở khóa'} tài khoản ${target.email}.`)
  }
  const unlock = lockTarget?.status === 'locked'

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Quản lý người dùng"
        description="Tra cứu tài khoản sinh viên, chủ trọ, quản trị viên và khóa tài khoản vi phạm theo quy định."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} notice={previewNotice} />
      {targetId && <Link className="text-sm font-semibold text-[#2457D6]" to={`${basePath}/users`}>Xem tất cả tài khoản</Link>}
      {!activePreview && previewNotice && <p role="status" className="text-sm text-[#0F766E]">{previewNotice}</p>}
      {effectiveState === 'loading' && <PortalStatusBlock state="loading" title="Đang tải dữ liệu" description="Vui lòng chờ." />}
      {effectiveState === 'error' && <PortalStatusBlock state="error" title="Chưa tải được dữ liệu" description="Thử kết nối lại." onRetry={live.reload} />}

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
              placeholder="Tìm theo tên, email hoặc mã tài khoản..."
              aria-label="Tìm người dùng"
              className={`${ADMIN_INPUT_CLASS} pl-10 pr-3`}
            />
          </div>

          <select
            aria-label="Vai trò"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as typeof roleFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Vai trò: Tất cả</option>
            <option value={UserRole.Student}>Sinh viên</option>
            <option value={UserRole.Landlord}>Chủ trọ</option>
            <option value={UserRole.Admin}>Quản trị viên</option>
          </select>

          <select
            aria-label="Trạng thái tài khoản"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đã khóa</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'ready' ? (
        <PortalContentCard compact>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13.5px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11.5px] font-bold uppercase tracking-[0.05em] text-[#64748B]">
                <tr>
                  <th className="rounded-l-[10px] px-3.5 py-3">Tài khoản</th>
                  <th className="px-3.5 py-3">Vai trò</th>
                  <th className="px-3.5 py-3">Trạng thái</th>
                  <th className="px-3.5 py-3">Ngày tham gia</th>
                  <th className="rounded-r-[10px] px-3.5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {pagedUsers.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-[#F8FAFC]/80">
                    <td className="px-3.5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[12px] font-bold text-[#2457D6]">
                          {getInitials(user.fullName, user.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F172A]">
                            {user.fullName ?? user.email}
                          </p>
                          <p className="truncate text-[12px] text-[#64748B]">
                            {user.email} · {user.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${ROLE_BADGE[user.role]}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                          user.status === 'active'
                            ? 'bg-[#CCFBF1] text-[#0F766E]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {user.status === 'active' ? 'Đang hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5 text-[#64748B]">{user.createdAt}</td>
                    <td className="px-3.5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailUser(user)}
                          className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Chi tiết</span>
                        </button>
                        {user.role !== UserRole.Admin ? (
                          <button
                            type="button"
                            onClick={() => setLockTarget(user)}
                            className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-[#FEE2E2]/80 px-2.5 text-[12.5px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            <span>{user.status === 'locked' ? 'Mở khóa' : 'Khóa'}</span>
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
          title="Không tìm thấy người dùng phù hợp"
          description="Thử điều chỉnh từ khóa hoặc bộ lọc vai trò, trạng thái."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Danh sách người dùng đang được hoàn thiện"
          description="Khi chức năng quản lý tài khoản sẵn sàng, thông tin tài khoản và thao tác khóa tài khoản vi phạm sẽ hiển thị tại đây."
        />
      ) : null}

      {detailUser ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết tài khoản"
        >
          <div className="w-full max-w-[460px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#0F172A]">Chi tiết tài khoản</h2>
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-[13.5px]">
              {detailUser.fullName ? (
                <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                  <dt className="text-[12px] text-[#64748B]">Họ và tên</dt>
                  <dd className="font-semibold text-[#0F172A]">{detailUser.fullName}</dd>
                </div>
              ) : null}
              <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                <dt className="text-[12px] text-[#64748B]">Email</dt>
                <dd className="font-semibold text-[#0F172A]">{detailUser.email}</dd>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                  <dt className="text-[12px] text-[#64748B]">Vai trò</dt>
                  <dd className="font-semibold text-[#0F172A]">{getRoleLabel(detailUser.role)}</dd>
                </div>
                <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                  <dt className="text-[12px] text-[#64748B]">Ngày tham gia</dt>
                  <dd className="font-semibold text-[#0F172A]">{detailUser.createdAt}</dd>
                </div>
              </div>
              {detailUser.lockReason ? (
                <div className="rounded-[10px] bg-[#FEE2E2]/75 p-3 text-[#B91C1C]">
                  <dt className="text-[12px] font-bold">Lý do khóa tài khoản</dt>
                  <dd className="mt-0.5">{detailUser.lockReason}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      ) : null}

      <ReasonActionModal
        open={Boolean(lockTarget)}
        title={unlock ? 'Mở khóa tài khoản' : 'Khóa tài khoản vi phạm'}
        targetLabel={lockTarget?.email ?? ''}
        reasonLabel={unlock ? 'Lý do mở khóa tài khoản' : 'Lý do khóa tài khoản'}
        confirmTitle={unlock ? 'Xác nhận mở khóa tài khoản này?' : 'Xác nhận khóa tài khoản này?'}
        confirmDescription={unlock
          ? 'Chủ tài khoản có thể đăng nhập lại. Các tin đủ điều kiện sẽ hiển thị trở lại.'
          : 'Phiên đang dùng bị vô hiệu hóa. Toàn bộ tin công khai của chủ trọ sẽ tạm ngừng hiển thị.'}
        submitLabel={unlock ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
        tone={unlock ? 'primary' : 'danger'}
        onSubmit={handleAccountLock}
        onClose={() => setLockTarget(null)}
      />
    </div>
  )
}
