import { useEffect, useState } from 'react'
import { ArrowUpRight, BarChart3, Building2, Clock, Flag, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ADMIN_SELECT_CLASS, AdminPreviewBanner } from '../../components/admin/AdminUiPrimitives'
import { PortalContentCard, PortalPageHeader } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import { useAuth } from '../../hooks/useAuth'
import { adminService } from '../../services/adminService'
import type { PendingModerationListing } from '../../services/adminService'
import type { AdminReportRecord, AdminStats, AdminReportStatus, AdminTimeRange } from '../../types/admin'
import { formatRentVnd, resolveRenderableImageUrl } from '../../utils/format'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const TIME_RANGES: readonly { id: AdminTimeRange; label: string }[] = [
  { id: '7d', label: '7 ngày qua' },
  { id: '30d', label: '30 ngày qua' },
  { id: '90d', label: '90 ngày qua' },
]

const REPORT_STATUS_BADGE: Record<AdminReportStatus, { label: string; className: string }> = {
  new: { label: 'Mới', className: 'bg-[#EFF6FF] text-[#2457D6]' },
  in_progress: { label: 'Đang xử lý', className: 'bg-[#FEF3C7] text-[#B45309]' },
  resolved: { label: 'Đã xử lý', className: 'bg-[#CCFBF1] text-[#0F766E]' },
}

export function AdminOverviewPage() {
  const { accessToken } = useAuth()
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [timeRange, setTimeRange] = useState<AdminTimeRange>('30d')
  const [apiPendingItems, setApiPendingItems] = useState<PendingModerationListing[] | null>(null)

  useEffect(() => {
    if (activePreview || !accessToken) return undefined
    const controller = new AbortController()
    adminService
      .getPendingModeration(accessToken, controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) setApiPendingItems(rows)
      })
      .catch(() => {
        if (!controller.signal.aborted) setApiPendingItems(null)
      })
    return () => controller.abort()
  }, [accessToken, activePreview])

  const [stats, setStats] = useState<AdminStats>()
  const [reports, setReports] = useState<AdminReportRecord[]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!accessToken || activePreview) return
    const controller = new AbortController()
    const to = new Date()
    const from = new Date(to.getTime() - parseInt(timeRange) * 86400000)
    Promise.all([
      adminService.getStats(accessToken, from.toISOString(), to.toISOString(), controller.signal),
      adminService.listReports(accessToken, controller.signal),
    ]).then(([summary, rows]) => {
      if (controller.signal.aborted) return
      setStats(summary)
      setReports(rows.filter(r => r.status !== 'resolved'))
      setFailed(false)
    }).catch(() => {
      if (!controller.signal.aborted) { setFailed(true); setStats(undefined); setReports(undefined) }
    })
    return () => controller.abort()
  }, [accessToken, activePreview, timeRange])

  const pendingItems = activePreview ? activePreview.pendingModeration : apiPendingItems
  const activityData = activePreview ? activePreview.activityByRange[timeRange] : stats ? Array.from({ length: parseInt(timeRange) + 1 }, (_, i) => {
    const day = new Date(Date.parse(stats.period.from) + i * 86400000 + 7 * 3600000).toISOString().slice(0,10)
    const item = stats.activity.find(row => row.day === day)
    return { date: day.slice(5).split('-').reverse().join('/'), listings: item?.listings ?? 0, approved: item?.approved ?? 0 }
  }) : []
  const previewKpi = activePreview ? activePreview.kpisByRange[timeRange] : stats ? {
    totalUsers: stats.totalAccounts, usersTrend: 'Đăng ký trong kỳ',
    totalListings: stats.listingCounts.reduce((sum, row) => sum + row.count, 0), listingsTrend: 'Tạo trong kỳ',
    openReports: reports?.length ?? 0, reportsTrend: 'Chưa giải quyết trên toàn hệ thống',
  } : null
  const previewOpenReports = activePreview
    ? activePreview.reports.filter((item) => item.status !== 'resolved')
    : reports ?? []

  const kpis = [
    {
      label: 'Người dùng mới',
      value: previewKpi ? previewKpi.totalUsers.toLocaleString('vi-VN') : '—',
      subtext: previewKpi ? previewKpi.usersTrend : 'Chưa có dữ liệu thống kê',
      Icon: Users,
      tone: 'bg-[#EFF6FF] text-[#2457D6]',
    },
    {
      label: 'Tin đăng mới',
      value: previewKpi ? previewKpi.totalListings.toLocaleString('vi-VN') : '—',
      subtext: previewKpi ? previewKpi.listingsTrend : 'Chưa có dữ liệu thống kê',
      Icon: Building2,
      tone: 'bg-[#CCFBF1] text-[#0F766E]',
    },
    {
      label: 'Tin chờ duyệt',
      value: pendingItems !== null ? String(pendingItems.length) : '—',
      subtext:
        pendingItems !== null
          ? activePreview
            ? 'Cần kiểm duyệt trong hàng đợi'
            : 'Dữ liệu hàng đợi hiện tại'
          : 'Chưa có dữ liệu thống kê',
      Icon: Clock,
      tone: 'bg-[#FEF3C7] text-[#B45309]',
    },
    {
      label: 'Báo cáo vi phạm',
      value: previewKpi ? String(previewKpi.openReports) : '—',
      subtext: previewKpi ? previewKpi.reportsTrend : 'Chưa có dữ liệu thống kê',
      Icon: Flag,
      tone: 'bg-[#FEE2E2] text-[#B91C1C]',
    },
  ]

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Tổng quan hệ thống"
        description="Giám sát hoạt động tin đăng, hàng đợi kiểm duyệt và phản ánh vi phạm trên toàn nền tảng."
        actions={
          <select
            aria-label="Khoảng thời gian thống kê"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as AdminTimeRange)}
            className={`${ADMIN_SELECT_CLASS} px-3.5 font-semibold`}
          >
            {TIME_RANGES.map((range) => (
              <option key={range.id} value={range.id}>
                {range.label}
              </option>
            ))}
          </select>
        }
      />

      <AdminPreviewBanner show={Boolean(activePreview)} />

      {/* 4 KPI Cards */}
      <section aria-label="Chỉ số hệ thống">
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {kpis.map(({ label, value, subtext, Icon, tone }) => (
            <div
              key={label}
              className="flex h-full flex-col justify-between rounded-[18px] border border-[#E2E8F0]/75 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-[#64748B]">{label}</span>
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3.5">
                <p className="text-[28px] font-extrabold leading-none tracking-[-0.02em] text-[#0F172A]">
                  {value}
                </p>
                <p className="mt-2 text-[12.5px] text-[#64748B]">{subtext}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* System Activity Chart */}
      <PortalContentCard
        compact
        title="Hoạt động hệ thống"
        subtitle="Biểu đồ biến động tin đăng mới và số tin đã phê duyệt theo thời gian."
        action={
          <Link
            to={`${basePath}/analytics`}
            className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#2457D6] hover:underline"
          >
            <span>Xem thống kê chi tiết</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        }
      >
        {activityData.length > 0 ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-[12.5px] font-medium text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2457D6]" />
                Tin đăng mới
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" />
                Tin đã phê duyệt
              </span>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#E2E8F0',
                      fontSize: '12.5px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="listings"
                    name="Tin đăng mới"
                    stroke="#2457D6"
                    fill="#EFF6FF"
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="approved"
                    name="Đã phê duyệt"
                    stroke="#0F766E"
                    fill="#CCFBF1"
                    fillOpacity={0.45}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="flex h-[200px] flex-col items-center justify-center rounded-[14px] bg-[#F8FAFC] px-6 text-center">
            <BarChart3 className="h-8 w-8 text-[#94A3B8]" />
            <p className="mt-3 text-[14.5px] font-semibold text-[#0F172A]">
              {failed ? 'Không tải được báo cáo' : 'Đang tải thống kê…'}
            </p>
            <p className="mt-1 max-w-[440px] text-[13.5px] text-[#64748B]">
              Số liệu theo ngày tại Việt Nam.
            </p>
          </div>
        )}
      </PortalContentCard>

      {/* Pending Moderation & Pending Reports 50:50 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-stretch">
        <PortalContentCard
          compact
          title="Tin cần kiểm duyệt"
          className="flex h-full flex-col justify-between"
          action={
            <Link
              to={`${basePath}/moderation`}
              className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#2457D6] hover:underline"
            >
              <span>Mở hàng đợi</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          }
        >
          {pendingItems && pendingItems.length > 0 ? (
            <div className="divide-y divide-[#F1F5F9]">
              {pendingItems.slice(0, 4).map((item) => {
                const thumbUrl = resolveRenderableImageUrl(item.images[0])
                return (
                  <div
                    key={`${item.id}-${item.version}`}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-12 w-14 shrink-0 overflow-hidden rounded-[10px] bg-[#EFF6FF]">
                        {thumbUrl ? (
                          <img src={thumbUrl} alt={item.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#2457D6]">
                            <Building2 className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-[#0F172A]">{item.title}</p>
                        <p className="mt-0.5 truncate text-[12.5px] text-[#64748B]">
                          <span className="font-semibold text-[#2457D6]">{formatRentVnd(item.monthlyRentVnd)}</span> ·{' '}
                          {item.area?.name ?? item.address} · v{item.version}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`${basePath}/moderation`}
                      className="shrink-0 rounded-[8px] bg-[#EFF6FF] px-3 py-1.5 text-[12.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
                    >
                      Xem xét
                    </Link>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-[14px] bg-[#F8FAFC] p-4">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[14.5px] font-semibold text-[#0F172A]">
                  {pendingItems === null
                    ? 'Chưa tải được hàng đợi kiểm duyệt'
                    : 'Hiện không có tin nào chờ kiểm duyệt'}
                </p>
                <p className="mt-1 text-[13.5px] text-[#64748B]">
                  Mở trang Kiểm duyệt tin đăng để rà soát và phê duyệt hoặc từ chối phiên bản mới.
                </p>
              </div>
            </div>
          )}
        </PortalContentCard>

        <PortalContentCard
          compact
          title="Báo cáo cần xử lý"
          className="flex h-full flex-col justify-between"
          action={
            <Link
              to={`${basePath}/reports`}
              className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#2457D6] hover:underline"
            >
              <span>Xem tất cả</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          }
        >
          {previewOpenReports.length > 0 ? (
            <div className="divide-y divide-[#F1F5F9]">
              {previewOpenReports.slice(0, 4).map((report) => {
                const badge = REPORT_STATUS_BADGE[report.status]
                return (
                  <div
                    key={report.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11.5px]">
                        <span className={`rounded-full px-2 py-0.5 font-bold ${badge.className}`}>
                          {badge.label}
                        </span>
                        <span className="text-[#64748B]">
                          {report.targetType === 'listing' ? 'Tin đăng' : 'Đánh giá'} · {report.createdAt}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[14px] font-bold text-[#0F172A]">
                        {report.targetTitle}
                      </p>
                      <p className="mt-0.5 truncate text-[12.5px] text-[#64748B]">{report.reason}</p>
                    </div>
                    <Link
                      to={`${basePath}/reports`}
                      className="shrink-0 rounded-[8px] bg-[#F8FAFC] px-3 py-1.5 text-[12.5px] font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
                    >
                      Xử lý
                    </Link>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-[14px] bg-[#F8FAFC] p-4">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                <Flag className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[14.5px] font-semibold text-[#0F172A]">
                  {failed ? 'Chưa tải được báo cáo' : reports || activePreview ? 'Không có báo cáo chờ xử lý' : 'Đang tải…'}
                </p>
                <p className="mt-1 text-[13.5px] text-[#64748B]">
                  Xem tất cả phản ánh trong mục Báo cáo vi phạm.
                </p>
              </div>
            </div>
          )}
        </PortalContentCard>
      </div>
    </div>
  )
}
