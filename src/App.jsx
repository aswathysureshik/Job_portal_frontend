
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'

// Public pages
import Home from './pages/Home'
import Jobs from './pages/Jobs'
import JobDetails from './pages/JobDetails'
import JobApplication from './pages/JobApplication'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import VerifyEmail from './pages/VerifyEmail'
import About from './pages/About'
import Contact from './pages/Contact'
import StaffLogin from './pages/StaffLogin'
import ApplicantProfile from './pages/ApplicantProfile'
import MyApplications from './pages/MyApplications'
import ChangePassword from './pages/ChangePassword'

// Admin pages
import Dashboard from './pages/system-admin/Dashboard'
import Users from './pages/system-admin/Users'
import Permissions from './pages/system-admin/Permissions'
import Exports from './pages/system-admin/Exports'
import ApplicantReview from './pages/applicant-review/ApplicantReview'
import JobsManagement from './pages/jobs-management/JobsManagement'
import FormsManagement from './pages/forms-management/FormsManagement'

// Permission component
import RequirePermission from './components/RequirePermission'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public pages */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <Home />
            </PublicLayout>
          }
        />

        <Route
          path="/jobs"
          element={
            <PublicLayout>
              <Jobs />
            </PublicLayout>
          }
        />

        <Route
          path="/jobs/:id"
          element={
            <PublicLayout>
              <JobDetails />
            </PublicLayout>
          }
        />

        <Route
          path="/jobs/:id/apply"
          element={
            <PublicLayout>
              <JobApplication />
            </PublicLayout>
          }
        />

        <Route
          path="/applicant-profile"
          element={
            <PublicLayout>
              <ApplicantProfile />
            </PublicLayout>
          }
        />

        <Route
          path="/my-applications"
          element={
            <PublicLayout>
              <MyApplications />
            </PublicLayout>
          }
        />


        <Route path="/change-password" element={<ChangePassword />} />

        <Route
          path="/login"
          element={
            <PublicLayout>
              <Login />
            </PublicLayout>
          }
        />

        <Route
          path="/register"
          element={
            <PublicLayout>
              <Register />
            </PublicLayout>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicLayout>
              <ForgotPassword />
            </PublicLayout>
          }
        />

        {/* Reset password */}
        <Route
          path="/reset-password"
          element={
            <PublicLayout>
              <ResetPassword />
            </PublicLayout>
          }
        />

        {/* Email verification */}
        <Route
          path="/verify-email"
          element={
            <PublicLayout>
              <VerifyEmail />
            </PublicLayout>
          }
        />

        <Route
          path="/staff-login"
          element={
            <PublicLayout>
              <StaffLogin />
            </PublicLayout>
          }
        />

        <Route
          path="/about"
          element={
            <PublicLayout>
              <About />
            </PublicLayout>
          }
        />

        <Route
          path="/contact"
          element={
            <PublicLayout>
              <Contact />
            </PublicLayout>
          }
        />

        {/* Admin dashboard */}
        <Route path="/dashboard" element={<AdminLayout />}>

          <Route index element={<Dashboard />} />

          <Route
            path="users"
            element={
              <RequirePermission permission="MANAGE_STAFF">
                <Users />
              </RequirePermission>
            }
          />

          <Route
            path="permissions"
            element={
              <RequirePermission roles={['SYSTEM_ADMIN', 'ADMIN']}>
                <Permissions />
              </RequirePermission>
            }
          />

          <Route
            path="applicant-review"
            element={
              <RequirePermission permission="VIEW_APPLICANTS">
                <ApplicantReview />
              </RequirePermission>
            }
          />

          <Route
            path="exports"
            element={
              <RequirePermission permission="DOWNLOAD_DATA">
                <Exports />
              </RequirePermission>
            }
          />

          <Route
            path="jobs"
            element={
              <RequirePermission permission="MANAGE_JOBS">
                <JobsManagement />
              </RequirePermission>
            }
          />

          <Route
            path="forms"
            element={
              <RequirePermission permission="MANAGE_JOBS">
                <FormsManagement />
              </RequirePermission>
            }
          />

        </Route>

      </Routes>
    </BrowserRouter>
  )
}

export default App
