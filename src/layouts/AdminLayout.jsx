
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import api from '../services/api'

function AdminLayout() {
  const navigate = useNavigate()

  const token =
    sessionStorage.getItem('access_token') ||
    localStorage.getItem('access_token')

  const storedUser =
    sessionStorage.getItem('user') ||
    localStorage.getItem('user')

  let user = null

  try {
    user = storedUser ? JSON.parse(storedUser) : null
  } catch {
    user = null
  }

  const allowedRoles = ['SYSTEM_ADMIN', 'ADMIN', 'STAFF']

  const [permissions, setPermissions] = useState([])
  const [loadingPermissions, setLoadingPermissions] = useState(true)
  const [permissionError, setPermissionError] = useState('')

  useEffect(() => {
    if (!token || !user || !allowedRoles.includes(user.role)) {
      setLoadingPermissions(false)
      return
    }

    async function fetchPermissions() {
      try {
        const response = await api.get('/permissions/my-permissions/')

        setPermissions(response.data.permissions || [])
      } catch (error) {
        setPermissionError(
          error.response?.data?.message ||
          'Unable to load permissions.'
        )
      } finally {
        setLoadingPermissions(false)
      }
    }

    fetchPermissions()
  }, [token, user?.role])

  const panelTitles = {
    SYSTEM_ADMIN: 'System Admin Panel',
    ADMIN: 'Admin Panel',
    STAFF: 'Staff Panel'
  }

  const panelTitle = panelTitles[user?.role] || 'Staff Panel'

  if (!token || !user) {
    return <Navigate to="/staff-login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  function hasPermission(permissionCode) {
    return permissions.some(
      (permission) =>
        permission.permission_code === permissionCode &&
        permission.is_granted === true
    )
  }

  function handleLogout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')

    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('refresh_token')
    sessionStorage.removeItem('user')

    navigate('/staff-login')
  }

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">

        <div className="admin-logo">
          <h2>SMEC TalentConnect</h2>
          <span>Administration</span>
        </div>


        <nav className="admin-navigation">

          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              isActive ? 'admin-nav-link active' : 'admin-nav-link'
            }
          >
            <i className="bi bi-speedometer2"></i>
            Dashboard
          </NavLink>

          {loadingPermissions && (
            <span className="admin-message">
              Loading permissions...
            </span>
          )}

          {!loadingPermissions && !permissionError && (
            <>

              {hasPermission('MANAGE_STAFF') && (
                <NavLink
                  to="/dashboard/users"
                  className={({ isActive }) =>
                    isActive ? 'admin-nav-link active' : 'admin-nav-link'
                  }
                >
                  <i className="bi bi-people"></i>
                  Users
                </NavLink>
              )}

              {['SYSTEM_ADMIN', 'ADMIN'].includes(user.role) && (
                <NavLink
                  to="/dashboard/permissions"
                  className={({ isActive }) =>
                    isActive ? 'admin-nav-link active' : 'admin-nav-link'
                  }
                >
                  <i className="bi bi-shield-lock"></i>
                  Permissions
                </NavLink>
              )}

              {hasPermission('VIEW_APPLICANTS') && (
                <NavLink
                  to="/dashboard/applicant-review"
                  className={({ isActive }) =>
                    isActive ? 'admin-nav-link active' : 'admin-nav-link'
                  }
                >
                  <i className="bi bi-person-lines-fill"></i>
                  Applications
                </NavLink>
              )}

              {hasPermission('MANAGE_JOBS') && (
                <NavLink
                  to="/dashboard/jobs"
                  className={({ isActive }) =>
                    isActive ? 'admin-nav-link active' : 'admin-nav-link'
                  }
                >
                  <i className="bi bi-briefcase"></i>
                  Jobs
                </NavLink>
              )}

              {hasPermission('MANAGE_JOBS') && (
                <NavLink
                  to="/dashboard/forms"
                  className={({ isActive }) =>
                    isActive ? 'admin-nav-link active' : 'admin-nav-link'
                  }
                >
                  <i className="bi bi-ui-checks-grid"></i>
                  Forms
                </NavLink>
              )}

              {hasPermission('DOWNLOAD_DATA') && (
                <NavLink
                  to="/dashboard/exports"
                  className={({ isActive }) =>
                    isActive ? 'admin-nav-link active' : 'admin-nav-link'
                  }
                >
                  <i className="bi bi-file-earmark-spreadsheet"></i>
                  Exports
                </NavLink>
              )}

            </>
          )}

          {permissionError && (
            <span className="admin-error">
              {permissionError}
            </span>
          )}

        </nav>

        <div className="admin-sidebar-bottom">

          <button
            className="admin-logout-link"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            Logout
          </button>

        </div>

      </aside>

      <main className="admin-main">

        <header className="admin-header">

          <div>
            <h3 className="admin-panel-title">{panelTitle}</h3>
            <p className="admin-panel-subtitle">Manage your job portal</p>
          </div>

          <div className="admin-profile">
            <i className="bi bi-person-circle"></i>

            <div>
              <strong>{user.full_name || user.username}</strong>
              <span>{user.role.replace('_', ' ')}</span>
            </div>
          </div>

        </header>

        <div className="admin-content">
          <Outlet
            context={{
              permissions,
              loadingPermissions,
              permissionError,
              user
            }}
          />
        </div>

      </main>

    </div>
  )
}

export default AdminLayout
