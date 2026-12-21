
import { Navigate, useOutletContext } from 'react-router-dom'

function RequirePermission({ permission, role, roles, children }) {
  const {
    permissions,
    loadingPermissions,
    permissionError,
    user
  } = useOutletContext()

  if (loadingPermissions) {
    return <p className="admin-message">Checking permissions...</p>
  }

  if (permissionError) {
    return <Navigate to="/dashboard" replace />
  }

  if (role && user.role !== role) {
    return <Navigate to="/dashboard" replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  if (permission) {
    const hasAccess = permissions.some(
      (item) =>
        item.permission_code === permission &&
        item.is_granted === true
    )

    if (!hasAccess) {
      return <Navigate to="/dashboard" replace />
    }
  }

  return children
}

export default RequirePermission
