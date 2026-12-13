import { useMemo, useState } from 'react'
import { Eye, Search, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminPagination,
  AdminPreviewBanner,
} from '../../components/admin/AdminUiPrimitives'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import { useAdminCollection } from '../../hooks/useAdminCollection'
import { adminService } from '../../services/adminService'
import type { AdminAuditAction, AdminAuditLogRecord } from '../../types/admin'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const ACTION_BADGE: Record<AdminAuditAction, string> = {
  approve_listing: 'bg-[#CCFBF1] text-[#0F766E]',
  reject_listing: 'bg-[#FEF3C7] text-[#B45309]',
  hide_listing: 'bg-[#FEE2E2] text-[#B91C1C]',
  lock_account: 'bg-[#FEE2E2] text-[#B91C1C]',
  unlock_account: 'bg-[#CCFBF1] text-[#0F766E]',
  change_report_status: 'bg-[#EFF6FF] text-[#2457D6]',
  hide_review: 'bg-[#EFF6FF] text-[#2457D6]',
}

const PAGE_SIZE = 5
const EMPTY_LOGS: AdminAuditLogRecord[] = []

export function AdminAuditLogsPage() {
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const live = useAdminCollection(Boolean(activePreview), adminService.listAudit, EMPTY_LOGS)
  const logs = activePreview ? activePreview.auditLogs : live.items
  const [loadedAt] = useState(Date.now)
  const [keyword, setKeyword] = useState('')
  const [actionFilter, setActionFilter] = useState('all')
  const [timeRange, setTimeRange] = useState('30d')
  const [page, setPage] = useState(1)
  const [detailLog, setDetailLog] = useState<AdminAuditLogRecord | null>(null)

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    const hours = Number.parseInt(timeRange, 10) * 24
    const startsAt = loadedAt - hours * 60 * 60 * 1000
    return logs.filter((item) => {
      if (!activePreview && Date.parse(item.createdAt) < startsAt) return false
      if (actionFilter !== 'all' && item.action !== actionFilter) return false
      if (
        q &&
        !item.target.toLowerCase().includes(q) &&
        !item.actor.toLowerCase().includes(q) &&
        !item.actionLabel.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [logs, actionFilter, keyword, timeRange, activePreview, loadedAt])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedLogs = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' = !activePreview && live.status !== 'ready'
    ? live.status
    : filtered.length ? 'ready' : 'empty'

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Nhật ký quản trị"
        description="Lịch sử thao tác kiểm duyệt, xử lý vi phạm và khóa tài khoản (chế độ chỉ đọc)."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} />
      {effectiveState === 'loading' && <PortalStatusBlock state="loading" title="Đang tải nhật ký" description="Vui lòng chờ." />}
      {effectiveState === 'error' && <PortalStatusBlock state="error" title="Chưa tải được nhật ký" description="Thử kết nối lại." onRetry={live.reload} />}

      <PortalContentCard compact>
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="Tìm theo người thực hiện hoặc đối tượng..."
              aria-label="Tìm nhật ký quản trị"
              className={`${ADMIN_INPUT_CLASS} pl-10 pr-3`}
            />
          </div>

          <select
            aria-label="Loại thao tác"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Loại thao tác: Tất cả</option>
            {activePreview && <option value="approve_listing">Phê duyệt tin đăng</option>}
            {activePreview && <option value="reject_listing">Từ chối tin đăng</option>}
            <option value="unlock_account">Mở khóa tài khoản</option>
            <option value="change_report_status">Đổi trạng thái báo cáo</option>
            <option value="hide_listing">Ẩn tin vi phạm</option>
            <option value="lock_account">Khóa tài khoản</option>
            <option value="hide_review">Ẩn đánh giá</option>
          </select>

          <select
            aria-label="Khoảng thời gian"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="7d">7 ngày qua</option>
            <option value="30d">30 ngày qua</option>
            <option value="90d">90 ngày qua</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'ready' ? (
        <PortalContentCard compact>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13.5px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11.5px] font-bold uppercase tracking-[0.05em] text-[#64748B]">
                <tr>
                  <th className="rounded-l-[10px] px-3.5 py-3">Người thực hiện</th>
                  <th className="px-3.5 py-3">Hành động</th>
                  <th className="px-3.5 py-3">Đối tượng</th>
                  <th className="px-3.5 py-3">Thời gian</th>
                  <th className="rounded-r-[10px] px-3.5 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {pagedLogs.map((log) => (
                  <tr key={log.id} className="transition-colors hover:bg-[#F8FAFC]/80">
                    <td className="px-3.5 py-3.5 font-semibold text-[#0F172A]">{log.actor}</td>
                    <td className="px-3.5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${ACTION_BADGE[log.action]}`}
                      >
                        {log.actionLabel}
                      </span>
                    </td>
                    <td className="max-w-[300px] truncate px-3.5 py-3.5 text-[#475569]">
                      {log.target}
                    </td>
                    <td className="px-3.5 py-3.5 text-[#64748B]">{log.createdAt}</td>
                    <td className="px-3.5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailLog(log)}
                        className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Xem</span>
                      </button>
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
          title="Chưa có nhật ký thao tác nào"
          description="Không có bản ghi quản trị nào khớp bộ lọc hiện tại."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Nhật ký quản trị đang được hoàn thiện"
          description="Lịch sử thao tác kiểm duyệt và xử lý vi phạm (chỉ đọc) sẽ hiển thị tại đây khi hệ thống hỗ trợ."
        />
      ) : null}

      {detailLog ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết nhật ký quản trị"
        >
          <div className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-[20px] bg-white p-6 [overflow-wrap:anywhere] shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#0F172A]">Chi tiết nhật ký</h2>
              <button
                type="button"
                onClick={() => setDetailLog(null)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-[13.5px]">
              <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                <dt className="text-[12px] text-[#64748B]">Người thực hiện</dt>
                <dd className="font-semibold text-[#0F172A]">{detailLog.actor}</dd>
              </div>
              <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                <dt className="text-[12px] text-[#64748B]">Hành động &amp; Đối tượng</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {detailLog.actionLabel} · {detailLog.target}
                </dd>
              </div>
              {detailLog.reason ? (
                <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                  <dt className="text-[12px] text-[#64748B]">Lý do</dt>
                  <dd className="text-[#334155]">{detailLog.reason}</dd>
                </div>
              ) : null}
              <div className="rounded-[10px] bg-[#F8FAFC] p-3">
                <dt className="text-[12px] text-[#64748B]">Thời gian</dt>
                <dd className="font-semibold text-[#0F172A]">{detailLog.createdAt}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : null}
    </div>
  )
}
