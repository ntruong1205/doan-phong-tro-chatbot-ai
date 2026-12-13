import { useEffect, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ADMIN_SELECT_CLASS, AdminPreviewBanner } from '../../components/admin/AdminUiPrimitives'
import { PortalContentCard, PortalPageHeader, PortalStatusBlock } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import type { AdminAnalyticsRange, AdminChartDatum, AdminStats } from '../../types/admin'
import { useAuth } from '../../hooks/useAuth'
import { adminService } from '../../services/adminService'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const ANALYTICS_GROUPS = [
  {
    id: 'status_area',
    title: 'Tin đăng theo trạng thái và khu vực',
    subtitle: 'Phân bố số lượng tin đăng theo khu vực trọng điểm tại TP.HCM.',
    unitLabel: 'Tin đăng',
    color: '#2457D6',
  },
  {
    id: 'rent_distribution',
    title: 'Mức giá thuê phòng',
    subtitle: 'Số phòng công khai theo khoảng giá thuê tháng (triệu đồng).',
    unitLabel: 'Phòng',
    color: '#0F766E',
  },
  {
    id: 'saves_contacts',
    title: 'Lượt lưu phòng và liên hệ chủ trọ',
    subtitle: 'Mức độ quan tâm qua lượt lưu tin (xanh) và lượt xem hoặc yêu cầu liên hệ (ngọc).',
    unitLabel: 'Lượt lưu',
    secondaryLabel: 'Liên hệ',
    color: '#2457D6',
  },
  {
    id: 'reports',
    title: 'Báo cáo vi phạm',
    subtitle: 'Số lượng báo cáo theo trạng thái hiện tại.',
    unitLabel: 'Báo cáo',
    color: '#DC2626',
  },
  {
    id: 'moderation_time',
    title: 'Thời gian xử lý kiểm duyệt',
    subtitle: 'Thời gian trung bình (giờ) từ khi gửi tin đến khi có quyết định.',
    unitLabel: 'Giờ TB',
    color: '#D97706',
  },
  {
    id: 'chatbot_usage',
    title: 'Mức độ sử dụng chatbot AI',
    subtitle: 'Lượt gửi tin nhắn đến Roomie AI.',
    unitLabel: 'Lượt gửi',
    color: '#2457D6',
  },
] as const

const statusLabels: Record<string, string> = {
  draft: 'Bản nháp', pending_review: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối', hidden: 'Đã ẩn',
  new: 'Mới', in_progress: 'Đang xử lý', resolved: 'Đã xử lý',
}

function dateField(value: Date) {
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${value.getFullYear()}-${month}-${day}`
}

function preset(range: AdminAnalyticsRange) {
  const end = new Date()
  const start = new Date(end)
  if (range === 'month') start.setDate(1)
  else start.setDate(start.getDate() - Number.parseInt(range, 10) + 1)
  return { start: dateField(start), end: dateField(end) }
}

function datasetsFor(stats: AdminStats): Record<string, AdminChartDatum[]> {
  return {
    status_area: stats.listingCounts.map((row) => ({
      label: `${row.areaName} · ${statusLabels[row.status] ?? row.status}`, value: row.count,
    })),
    rent_distribution: ['under2500000','2500000to4000000','over4000000'].map((band, i) => ({
      label: ['Dưới 2,5', '2,5 – 4', 'Trên 4'][i], value: stats.priceDistribution.find(row => row.band === band)?.count ?? 0,
    })),
    saves_contacts: [{ label: 'Trong kỳ', value: stats.interactions.saveCount, secondaryValue: stats.interactions.contactCount + stats.contactViews }],
    reports: stats.reportCounts.map(({ status, count }) => ({ label: statusLabels[status] ?? status, value: count })),
    moderation_time: stats.reviewTime.averageSeconds === null ? [] : [{ label: 'Trung bình', value: stats.reviewTime.averageSeconds / 3600 }],
    chatbot_usage: stats.chatUsage.status === 'available' ? [{ label: 'Trong kỳ', value: stats.chatUsage.count }] : [],
  }
}

export function AdminAnalyticsPage() {
  const { accessToken } = useAuth()
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [timeRange, setTimeRange] = useState<AdminAnalyticsRange | 'custom'>('30d')
  const [draft, setDraft] = useState(() => preset('30d'))
  const [period, setPeriod] = useState(draft)
  const [snapshot, setSnapshot] = useState<{ period: typeof period; value: AdminStats | null } | null>(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!accessToken || activePreview) return
    const request = new AbortController()
    const start = new Date(`${period.start}T00:00:00`)
    const end = new Date(`${period.end}T00:00:00`)
    end.setDate(end.getDate() + 1)
    adminService.getStats(accessToken, start.toISOString(), end.toISOString(), request.signal)
      .then((value) => { if (!request.signal.aborted) setSnapshot({ period, value }) })
      .catch(() => { if (!request.signal.aborted) setSnapshot({ period, value: null }) })
    return () => request.abort()
  }, [accessToken, activePreview, period, retry])

  const ready = snapshot?.period === period
  const stats = ready ? snapshot.value : null
  const datasets = activePreview ? activePreview.analyticsByRange[timeRange === 'custom' ? '30d' : timeRange]
    : stats ? datasetsFor(stats) : {}

  const selectRange = (range: AdminAnalyticsRange) => {
    setTimeRange(range)
    const next = preset(range)
    setDraft(next)
    setPeriod(next)
  }

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Thống kê và báo cáo"
        description="Tổng hợp các chỉ số vận hành nền tảng theo từng khoảng thời gian."
        actions={
          <select
            aria-label="Khoảng thời gian thống kê"
            value={timeRange}
            onChange={(e) => selectRange(e.target.value as AdminAnalyticsRange)}
            className={`${ADMIN_SELECT_CLASS} px-3.5 font-semibold`}
          >
            <option value="7d">7 ngày qua</option>
            <option value="30d">30 ngày qua</option>
            <option value="90d">90 ngày qua</option>
            <option value="month">Tháng này</option>
            {timeRange === 'custom' && <option value="custom" disabled>Khoảng tùy chọn</option>}
          </select>
        }
      />

      <AdminPreviewBanner show={Boolean(activePreview)} />

      {!activePreview && <PortalContentCard compact>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
          event.preventDefault()
          setTimeRange('custom')
          setPeriod({ ...draft })
        }}>
          <label className="grid gap-1 text-sm font-medium">Từ ngày
            <input type="date" required value={draft.start} max={draft.end}
              onChange={(event) => setDraft({ ...draft, start: event.target.value })} className={ADMIN_SELECT_CLASS} />
          </label>
          <label className="grid gap-1 text-sm font-medium">Đến ngày
            <input type="date" required value={draft.end} min={draft.start}
              onChange={(event) => setDraft({ ...draft, end: event.target.value })} className={ADMIN_SELECT_CLASS} />
          </label>
          <button type="submit" className="h-10 rounded-[10px] bg-[#2457D6] px-4 text-sm font-semibold text-white">Áp dụng</button>
        </form>
      </PortalContentCard>}
      {!activePreview && !ready && <PortalStatusBlock state="loading" title="Đang tải thống kê" description="Vui lòng chờ." />}
      {!activePreview && ready && !stats && <PortalStatusBlock state="error" title="Chưa tải được thống kê"
        description="Thử kết nối lại." onRetry={() => { setSnapshot(null); setRetry((current) => current + 1) }} />}

      {(activePreview || stats) && <div className="grid gap-5 lg:grid-cols-2">
        {ANALYTICS_GROUPS.map((group) => {
          const data = datasets[group.id] ?? []
          const hasSecondary = data.some((d) => typeof d.secondaryValue === 'number')
          return (
            <PortalContentCard
              key={group.id}
              compact
              title={group.title}
              subtitle={group.subtitle}
              className="flex flex-col justify-between"
            >
              {stats && group.id === 'rent_distribution' &&
                <p className="mb-3 text-sm font-semibold">Số mẫu: {stats.roomPrices.sampleSize}
                  {stats.roomPrices.averageVnd !== null && ` · ${stats.roomPrices.averageVnd.toLocaleString('vi-VN')} đ/tháng`}
                </p>}
              {stats && group.id === 'moderation_time' &&
                <p className="mb-3 text-sm font-semibold">Số mẫu: {stats.reviewTime.sampleSize}
                  {stats.reviewTime.averageSeconds !== null && ` · ${(stats.reviewTime.averageSeconds / 3600).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giờ`}
                </p>}
              {data.length > 0 ? (
                <div className="h-[235px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: '#E2E8F0',
                          fontSize: '12.5px',
                        }}
                      />
                      <Bar
                        dataKey="value"
                        name={group.unitLabel}
                        fill={group.color}
                        radius={[6, 6, 0, 0]}
                      />
                      {hasSecondary ? (
                        <Bar
                          dataKey="secondaryValue"
                          name={'secondaryLabel' in group ? group.secondaryLabel : 'Phụ'}
                          fill="#0F766E"
                          radius={[6, 6, 0, 0]}
                        />
                      ) : null}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-[210px] flex-col items-center justify-center rounded-[14px] bg-[#F8FAFC] px-5 text-center">
                  <BarChart3 className="h-7 w-7 text-[#94A3B8]" />
                  <p className="mt-2.5 text-[14px] font-semibold text-[#0F172A]">
                    {group.id === 'chatbot_usage' && stats?.chatUsage.status === 'unavailable'
                      ? 'Nguồn dữ liệu chatbot chưa sẵn sàng.'
                      : 'Chưa có dữ liệu'}
                  </p>
                </div>
              )}
            </PortalContentCard>
          )
        })}
      </div>}
    </div>
  )
}
