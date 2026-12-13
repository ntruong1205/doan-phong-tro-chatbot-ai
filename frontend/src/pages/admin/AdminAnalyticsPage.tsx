import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ADMIN_SELECT_CLASS, AdminPreviewBanner } from '../../components/admin/AdminUiPrimitives'
import { PortalContentCard, PortalPageHeader } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import type { AdminAnalyticsRange } from '../../types/admin'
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
    subtitle: 'Phân khúc giá thuê phòng trọ phổ biến theo ngân sách sinh viên.',
    unitLabel: 'Số phòng',
    color: '#0F766E',
  },
  {
    id: 'saves_contacts',
    title: 'Lượt lưu phòng và liên hệ chủ trọ',
    subtitle: 'Mức độ quan tâm qua lượt lưu tin (xanh) và yêu cầu liên hệ (ngọc).',
    unitLabel: 'Lượt lưu',
    secondaryLabel: 'Liên hệ',
    color: '#2457D6',
  },
  {
    id: 'reports',
    title: 'Báo cáo vi phạm',
    subtitle: 'Số lượng báo cáo theo nhóm lý do tiếp nhận.',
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
    subtitle: 'Phân loại nhu cầu phổ biến trong các phiên hỏi đáp Roomie AI.',
    unitLabel: 'Phiên hỏi đáp',
    color: '#2457D6',
  },
] as const

export function AdminAnalyticsPage() {
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [timeRange, setTimeRange] = useState<AdminAnalyticsRange>('30d')
  const datasets = activePreview ? activePreview.analyticsByRange[timeRange] : {}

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
            onChange={(e) => setTimeRange(e.target.value as AdminAnalyticsRange)}
            className={`${ADMIN_SELECT_CLASS} px-3.5 font-semibold`}
          >
            <option value="7d">7 ngày qua</option>
            <option value="30d">30 ngày qua</option>
            <option value="90d">90 ngày qua</option>
            <option value="month">Tháng này</option>
          </select>
        }
      />

      <AdminPreviewBanner show={Boolean(activePreview)} />

      <div className="grid gap-5 lg:grid-cols-2">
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
                    Chưa có dữ liệu thống kê
                  </p>
                  <p className="mt-1 max-w-[360px] text-[13px] text-[#64748B]">
                    Biểu đồ và bảng số liệu sẽ hiển thị tại đây khi chức năng phân tích sẵn sàng.
                  </p>
                </div>
              )}
            </PortalContentCard>
          )
        })}
      </div>
    </div>
  )
}
