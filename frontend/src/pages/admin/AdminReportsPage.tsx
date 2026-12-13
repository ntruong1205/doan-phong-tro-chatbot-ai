import { useMemo, useState } from 'react'
import { CheckCircle2, Clock, Eye, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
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
import type { AdminReportRecord, AdminReportStatus, AdminReportTarget } from '../../types/admin'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const STATUS_STYLE: Record<AdminReportStatus, { label: string; className: string }> = {
  new: { label: 'Mới', className: 'bg-[#EFF6FF] text-[#2457D6]' },
  in_progress: { label: 'Đang xử lý', className: 'bg-[#FEF3C7] text-[#B45309]' },
  resolved: { label: 'Đã xử lý', className: 'bg-[#CCFBF1] text-[#0F766E]' },
}

const PAGE_SIZE = 5
const EMPTY_REPORTS: AdminReportRecord[] = []

export function AdminReportsPage() {
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [previewReports, setPreviewReports] = useState<AdminReportRecord[]>(
    () => activePreview?.reports ?? [],
  )
  const [previewNotice, setPreviewNotice] = useState<string | null>(null)
  const [targetFilter, setTargetFilter] = useState<'all' | AdminReportTarget>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AdminReportStatus>('all')
  const [page, setPage] = useState(1)
  const [detailReport, setDetailReport] = useState<AdminReportRecord | null>(null)
  const [actionTarget, setActionTarget] = useState<AdminReportRecord | null>(null)
  const [nextStatus, setNextStatus] = useState<Exclude<AdminReportStatus, 'new'>>('resolved')

  const live = useAdminCollection(Boolean(activePreview), adminService.listReports, EMPTY_REPORTS)
  const reports = activePreview ? previewReports : live.items

  const filtered = useMemo(
    () =>
      reports.filter((r) => {
        if (targetFilter !== 'all' && r.targetType !== targetFilter) return false
        if (statusFilter !== 'all' && r.status !== statusFilter) return false
        return true
      }),
    [reports, targetFilter, statusFilter],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedReports = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' = !activePreview && live.status !== 'ready'
    ? live.status
    : filtered.length ? 'ready' : 'empty'

  const handleResolve = async (reason: string) => {
    if (!actionTarget) return
    const target = actionTarget
    if (!activePreview) {
      if (!live.accessToken) return
      await adminService.changeReportStatus(live.accessToken, target.id, nextStatus, reason)
      live.reload()
    } else setPreviewReports((prev) =>
      prev.map((r) =>
        r.id === target.id
          ? {
              ...r,
              status: nextStatus,
              resolutionNote: reason,
              updatedAt: 'Vừa cập nhật',
            }
          : r,
      ),
    )
    setActionTarget(null)
    setPreviewNotice(
      `Đã cập nhật báo cáo ${target.id} sang "${STATUS_STYLE[nextStatus].label}".`,
    )
  }

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Báo cáo vi phạm"
        description="Tiếp nhận, cập nhật tiến trình xử lý và áp dụng biện pháp đối với tin đăng hoặc đánh giá vi phạm."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} notice={previewNotice} />
      {!activePreview && previewNotice && <p role="status" className="text-sm text-[#0F766E]">{previewNotice}</p>}
      {effectiveState === 'loading' && <PortalStatusBlock state="loading" title="Đang tải dữ liệu" description="Vui lòng chờ." />}
      {effectiveState === 'error' && <PortalStatusBlock state="error" title="Chưa tải được dữ liệu" description="Thử kết nối lại." onRetry={live.reload} />}

      <PortalContentCard compact>
        <div className="grid gap-3 sm:grid-cols-2 lg:max-w-[520px]">
          <select
            aria-label="Đối tượng báo cáo"
            value={targetFilter}
            onChange={(e) => {
              setTargetFilter(e.target.value as typeof targetFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Đối tượng: Tất cả</option>
            <option value="listing">Tin đăng</option>
            <option value="review">Đánh giá</option>
          </select>

          <select
            aria-label="Trạng thái xử lý"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="new">Mới</option>
            <option value="in_progress">Đang xử lý</option>
            <option value="resolved">Đã xử lý</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'ready' ? (
        <PortalContentCard compact>
          <div className="divide-y divide-[#F1F5F9]">
            {pagedReports.map((report) => {
              const badge = STATUS_STYLE[report.status]
              return (
                <article
                  key={report.id}
                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className={`rounded-full px-2.5 py-0.5 font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="font-semibold text-[#475569]">
                        {report.targetType === 'listing' ? 'Tin đăng' : 'Đánh giá'}
                      </span>
                      <span className="text-[#94A3B8]">• {report.createdAt}</span>
                      {report.reporterEmail ? (
                        <span className="text-[#64748B]">• Người gửi: {report.reporterEmail}</span>
                      ) : null}
                    </div>
                    <h2 className="mt-1.5 text-[15.5px] font-bold text-[#0F172A]">
                      {report.targetTitle}
                    </h2>
                    <p className="mt-1 text-[13.5px] font-medium text-[#475569]">
                      Lý do: {report.reason}
                    </p>
                    {report.resolutionNote ? (
                      <p className="mt-1 text-[13px] text-[#0F766E]">
                        Ghi nhận xử lý: {report.resolutionNote}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailReport(report)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#E2E8F0] bg-white px-3 text-[13px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Xem chi tiết</span>
                    </button>
                    {report.status === 'new' && <button
                      type="button"
                      onClick={() => { setNextStatus('in_progress'); setActionTarget(report) }}
                      className="inline-flex h-9 items-center rounded-[9px] border border-[#E2E8F0] px-3.5 text-[13px] font-semibold text-[#2457D6]"
                    >Tiếp nhận xử lý</button>}
                    {report.status !== 'resolved' && <button
                      type="button"
                      onClick={() => { setNextStatus('resolved'); setActionTarget(report) }}
                      className="inline-flex h-9 items-center rounded-[9px] bg-[#2457D6] px-3.5 text-[13px] font-semibold text-white hover:bg-[#1D46B3]"
                    >Hoàn tất xử lý</button>}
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
          title="Không có báo cáo phù hợp"
          description="Thử chọn bộ lọc đối tượng hoặc trạng thái xử lý khác."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Hàng đợi xử lý báo cáo vi phạm đang được hoàn thiện"
          description="Khi tính năng tiếp nhận và xử lý báo cáo sẵn sàng, các phản ánh với 3 trạng thái Mới, Đang xử lý và Đã xử lý sẽ hiển thị tại đây."
        />
      ) : null}

      {detailReport ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết báo cáo vi phạm"
        >
          <div className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[20px] bg-white p-6 [overflow-wrap:anywhere] shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-bold text-[#0F172A]">Chi tiết báo cáo</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${STATUS_STYLE[detailReport.status].className}`}>
                  {STATUS_STYLE[detailReport.status].label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDetailReport(null)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-[14px]">
              <p className="font-bold text-[#0F172A]">{detailReport.targetTitle}</p>
              {detailReport.targetId && (
                <Link className="font-semibold text-[#2457D6]" to={`${basePath}/${detailReport.targetType === 'listing' ? 'listings' : 'reviews'}?targetId=${encodeURIComponent(detailReport.targetId)}`}>
                  Mở {detailReport.targetType === 'listing' ? 'tin' : 'đánh giá'} #{detailReport.targetId}
                </Link>
              )}
              <p className="text-[#475569]">Lý do: {detailReport.reason}</p>
              {detailReport.description && <p className="rounded-[12px] bg-[#F8FAFC] p-3.5 text-[#334155]">{detailReport.description}</p>}

              {/* Progress steps */}
              <div className="rounded-[12px] border border-[#E2E8F0] p-3.5">
                <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.04em] text-[#64748B]">
                  Tiến trình xử lý
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[12.5px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-[#0F766E]">
                    <CheckCircle2 className="h-4 w-4" /> Mới ({detailReport.createdAt})
                  </span>
                  <span className="text-[#94A3B8]">→</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      detailReport.status === 'in_progress'
                        ? 'text-[#0F766E]'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    <Clock className="h-4 w-4" /> Đang xử lý
                  </span>
                  <span className="text-[#94A3B8]">→</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      detailReport.status === 'resolved' ? 'text-[#0F766E]' : 'text-[#94A3B8]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Đã xử lý
                  </span>
                </div>
                {detailReport.resolutionNote ? (
                  <p className="mt-2 text-[13px] text-[#334155]">
                    Kết quả: {detailReport.resolutionNote}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ReasonActionModal
        open={Boolean(actionTarget)}
        title="Cập nhật kết quả xử lý báo cáo"
        targetLabel={actionTarget?.targetTitle ?? ''}
        reasonLabel="Ghi nhận kết quả xử lý"
        confirmTitle="Xác nhận cập nhật trạng thái báo cáo?"
        confirmDescription="Kết quả xử lý sẽ được lưu vào hệ thống quản trị."
        submitLabel="Lưu kết quả"
        tone="primary"
        onSubmit={handleResolve}
        onClose={() => setActionTarget(null)}
      />
    </div>
  )
}
