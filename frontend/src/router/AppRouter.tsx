import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { GuestGuard, ProtectedRoute } from '../components/auth/RouteGuards'
import { AdminLayout } from '../layouts/AdminLayout'
import { LandlordLayout } from '../layouts/LandlordLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { AboutPage } from '../pages/AboutPage'
import { HomePage } from '../pages/HomePage'
import { MapPage } from '../pages/MapPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PartnershipPage } from '../pages/PartnershipPage'
import { RoomsSearchPage } from '../pages/RoomsSearchPage'
import { SavedRoomsPage } from '../pages/SavedRoomsPage'
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage'
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage'
import { AdminListingsPage } from '../pages/admin/AdminListingsPage'
import { AdminModerationPage } from '../pages/admin/AdminModerationPage'
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage'
import { AdminProfilePage } from '../pages/admin/AdminProfilePage'
import { AdminReportsPage } from '../pages/admin/AdminReportsPage'
import { AdminReviewsPage } from '../pages/admin/AdminReviewsPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { AuthPage } from '../pages/auth/AuthPage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { LandlordCreateListingPage } from '../pages/landlord/LandlordCreateListingPage'
import { LandlordEditListingPage } from '../pages/landlord/LandlordEditListingPage'
import { LandlordListingsPage } from '../pages/landlord/LandlordListingsPage'
import { LandlordModerationPage } from '../pages/landlord/LandlordModerationPage'
import { LandlordOverviewPage } from '../pages/landlord/LandlordOverviewPage'
import { LandlordProfilePage } from '../pages/landlord/LandlordProfilePage'
import { ListingDetailPage } from '../pages/listings/ListingDetailPage'
import { StudentContactsPage } from '../pages/student/StudentContactsPage'
import { StudentOverviewPage } from '../pages/student/StudentOverviewPage'
import { StudentProfilePage } from '../pages/student/StudentProfilePage'
import { StudentReportsPage } from '../pages/student/StudentReportsPage'
import { StudentReviewsPage } from '../pages/student/StudentReviewsPage'
import { StudentSavedRoomsPage } from '../pages/student/StudentSavedRoomsPage'
import { UserRole } from '../types/api'

const DevUiPreviewRoutes = import.meta.env.DEV
  ? lazy(() => import('../dev/UiPreviewPage'))
  : null

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [pathname, hash])

  return null
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTopOnRouteChange />
      <Routes>
        {import.meta.env.DEV && DevUiPreviewRoutes ? (
          <Route
            path="dev/ui-preview/*"
            element={
              <Suspense fallback={null}>
                <DevUiPreviewRoutes />
              </Suspense>
            }
          />
        ) : null}

        {/* Guest-only Auth routes */}
        <Route
          path="auth"
          element={
            <GuestGuard>
              <AuthPage />
            </GuestGuard>
          }
        />
        <Route
          path="login"
          element={
            <GuestGuard>
              <AuthPage />
            </GuestGuard>
          }
        />
        <Route
          path="register"
          element={
            <GuestGuard>
              <RegisterPage />
            </GuestGuard>
          }
        />

        {/* Protected Student Portal */}
        <Route
          path="student"
          element={
            <ProtectedRoute allowedRoles={[UserRole.Student]}>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentOverviewPage />} />
          <Route path="saved" element={<StudentSavedRoomsPage />} />
          <Route path="contacts" element={<StudentContactsPage />} />
          <Route path="reviews" element={<StudentReviewsPage />} />
          <Route path="reports" element={<StudentReportsPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>

        {/* Protected Landlord Portal */}
        <Route
          path="landlord"
          element={
            <ProtectedRoute allowedRoles={[UserRole.Landlord]}>
              <LandlordLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<LandlordOverviewPage />} />
          <Route path="listings" element={<LandlordListingsPage />} />
          <Route path="listings/new" element={<LandlordCreateListingPage />} />
          <Route path="listings/:id/edit" element={<LandlordEditListingPage />} />
          <Route path="moderation" element={<LandlordModerationPage />} />
          <Route path="profile" element={<LandlordProfilePage />} />
        </Route>

        {/* Protected Admin Portal */}
        <Route
          path="admin"
          element={
            <ProtectedRoute allowedRoles={[UserRole.Admin]}>
              <AdminLayout />
            </ProtectedRoute>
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

        {/* Public Pages */}
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="rooms" element={<RoomsSearchPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="partnership" element={<PartnershipPage />} />
          <Route path="saved" element={<SavedRoomsPage />} />
          <Route path="listings/:id" element={<ListingDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
