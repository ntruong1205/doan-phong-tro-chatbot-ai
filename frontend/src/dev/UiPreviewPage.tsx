import { useMemo } from 'react'
import { Building2, Eye, GraduationCap, ShieldCheck } from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AdminPreviewContext } from '../contexts/adminPreviewContextObject'
import { AuthContext } from '../contexts/authContextObject'
import type { AuthContextValue } from '../contexts/authContextObject'
import { ADMIN_PREVIEW_FIXTURES } from './adminPreviewFixtures'
import { AdminLayout } from '../layouts/AdminLayout'
import { LandlordLayout } from '../layouts/LandlordLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage'
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage'
import { AdminListingsPage } from '../pages/admin/AdminListingsPage'
import { AdminModerationPage } from '../pages/admin/AdminModerationPage'
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage'
import { AdminProfilePage } from '../pages/admin/AdminProfilePage'
import { AdminReportsPage } from '../pages/admin/AdminReportsPage'
import { AdminReviewsPage } from '../pages/admin/AdminReviewsPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { LandlordCreateListingPage } from '../pages/landlord/LandlordCreateListingPage'
import { LandlordEditListingPage } from '../pages/landlord/LandlordEditListingPage'
import { LandlordListingsPage } from '../pages/landlord/LandlordListingsPage'
import { LandlordModerationPage } from '../pages/landlord/LandlordModerationPage'
import { LandlordOverviewPage } from '../pages/landlord/LandlordOverviewPage'
import { LandlordProfilePage } from '../pages/landlord/LandlordProfilePage'
import { StudentContactsPage } from '../pages/student/StudentContactsPage'
import { StudentOverviewPage } from '../pages/student/StudentOverviewPage'
import { StudentProfilePage } from '../pages/student/StudentProfilePage'
import { StudentReportsPage } from '../pages/student/StudentReportsPage'
import { StudentReviewsPage } from '../pages/student/StudentReviewsPage'
import { StudentSavedRoomsPage } from '../pages/student/StudentSavedRoomsPage'

const PREVIEW_PORTALS = [
  {
    id: 'student',
    label: 'Student Portal',
    to: '/dev/ui-preview/student',
    Icon: GraduationCap,
  },
  {
    id: 'landlord',
    label: 'Landlord Portal',
    to: '/dev/ui-preview/landlord',
    Icon: Building2,
  },
  {
    id: 'admin',
    label: 'Admin Portal',
    to: '/dev/ui-preview/admin',
    Icon: ShieldCheck,
  },
] as const

const STUDENT_PAGES = [
  { label: 'Tổng quan', to: '/dev/ui-preview/student' },
  { label: 'Phòng đã lưu', to: '/dev/ui-preview/student/saved' },
  { label: 'Liên hệ chủ trọ', to: '/dev/ui-preview/student/contacts' },
  { label: 'Đánh giá', to: '/dev/ui-preview/student/reviews' },
  { label: 'Báo cáo', to: '/dev/ui-preview/student/reports' },
  { label: 'Hồ sơ', to: '/dev/ui-preview/student/profile' },
] as const

const LANDLORD_PAGES = [
  { label: 'Tổng quan', to: '/dev/ui-preview/landlord' },
  { label: 'Quản lý tin', to: '/dev/ui-preview/landlord/listings' },
  { label: 'Đăng tin mới', to: '/dev/ui-preview/landlord/listings/new' },
  { label: 'Chỉnh sửa tin', to: '/dev/ui-preview/landlord/listings/preview/edit' },
  { label: 'Kiểm duyệt', to: '/dev/ui-preview/landlord/moderation' },
  { label: 'Hồ sơ', to: '/dev/ui-preview/landlord/profile' },
] as const

const ADMIN_PAGES = [
  { label: 'Tổng quan', to: '/dev/ui-preview/admin' },
  { label: 'Kiểm duyệt', to: '/dev/ui-preview/admin/moderation' },
  { label: 'Tin đăng', to: '/dev/ui-preview/admin/listings' },
  { label: 'Người dùng', to: '/dev/ui-preview/admin/users' },
  { label: 'Báo cáo', to: '/dev/ui-preview/admin/reports' },
  { label: 'Đánh giá', to: '/dev/ui-preview/admin/reviews' },
  { label: 'Thống kê', to: '/dev/ui-preview/admin/analytics' },
  { label: 'Nhật ký', to: '/dev/ui-preview/admin/audit-logs' },
  { label: 'Hồ sơ', to: '/dev/ui-preview/admin/profile' },
] as const

/**
 * Dev-only UI Preview shell. Excluded from production bundle via import.meta.env.DEV.
 * Does not call authentication endpoints and does not forge user/JWT data.
 */
export default function UiPreviewRoutes() {
  const location = useLocation()
  const navigate = useNavigate()

  const activePortal = location.pathname.startsWith('/dev/ui-preview/admin')
    ? 'admin'
    : location.pathname.startsWith('/dev/ui-preview/landlord')
      ? 'landlord'
      : 'student'

  const quickPages =
    activePortal === 'admin'
      ? ADMIN_PAGES
      : activePortal === 'landlord'
        ? LANDLORD_PAGES
        : STUDENT_PAGES

  const previewAuthValue = useMemo<AuthContextValue>(
    () => ({
      status: 'unauthenticated',
      user: null,
      email: null,
      accessToken: null,
      sessionNotice: null,
      login: () => Promise.reject(new Error('UI Preview mode')),
      register: () => Promise.reject(new Error('UI Preview mode')),
      logout: () => navigate(`/dev/ui-preview/${activePortal}`),
      clearSessionNotice: () => {},
    }),
    [activePortal, navigate],
  )

  return (
    <AuthContext.Provider value={previewAuthValue}>
      <AdminPreviewContext.Provider value={ADMIN_PREVIEW_FIXTURES}>
        <div className="min-h-screen bg-[#F8FAFC]">
        {/* Dev Preview Toolbar */}
        <div className="border-b border-[#1E293B] bg-[#0F172A] py-2.5 text-white">
          <div className="roomie-container-wide flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2457D6] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em]">
                <Eye className="h-3 w-3" />
                <span>Dev UI Preview</span>
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {PREVIEW_PORTALS.map(({ id, label, to, Icon }) => {
                  const active = location.pathname.startsWith(to)
                  return (
                    <Link
                      key={id}
                      to={to}
                      className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                        active
                          ? 'bg-white text-[#0F172A]'
                          : 'bg-white/10 text-[#CBD5E1] hover:bg-white/20 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {quickPages.map((page) => {
                const active = location.pathname === page.to
                return (
                  <Link
                    key={page.to}
                    to={page.to}
                    className={`rounded-[7px] px-2 py-1 text-[11.5px] font-medium transition-colors ${
                      active
                        ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]'
                        : 'text-[#94A3B8] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {page.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        <Routes>
          <Route index element={<Navigate to="student" replace />} />
          <Route
            path="student"
            element={
              <StudentLayout
                basePath="/dev/ui-preview/student"
                onExit={() => navigate('/dev/ui-preview/student')}
              />
            }
          >
            <Route index element={<StudentOverviewPage />} />
            <Route path="saved" element={<StudentSavedRoomsPage />} />
            <Route path="contacts" element={<StudentContactsPage />} />
            <Route path="reviews" element={<StudentReviewsPage />} />
            <Route path="reports" element={<StudentReportsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>

          <Route
            path="landlord"
            element={
              <LandlordLayout
                basePath="/dev/ui-preview/landlord"
                onExit={() => navigate('/dev/ui-preview/landlord')}
              />
            }
          >
            <Route index element={<LandlordOverviewPage />} />
            <Route path="listings" element={<LandlordListingsPage />} />
            <Route path="listings/new" element={<LandlordCreateListingPage />} />
            <Route path="listings/:id/edit" element={<LandlordEditListingPage />} />
            <Route path="moderation" element={<LandlordModerationPage />} />
            <Route path="profile" element={<LandlordProfilePage />} />
          </Route>

          <Route
            path="admin"
            element={
              <AdminLayout
                basePath="/dev/ui-preview/admin"
                onExit={() => navigate('/dev/ui-preview/admin')}
              />
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="moderation" element={<AdminModerationPage />} />
            <Route path="listings" element={<AdminListingsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="student" replace />} />
        </Routes>
        </div>
      </AdminPreviewContext.Provider>
    </AuthContext.Provider>
  )
}
