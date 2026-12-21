
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import './Permissions.css'

function Permissions() {
  const [searchParams] = useSearchParams()
  const userIdFromUrl = searchParams.get('user_id')

  const storedUser =
    sessionStorage.getItem('user') ||
    localStorage.getItem('user')

  let loggedInUser = null

  try {
    loggedInUser = storedUser ? JSON.parse(storedUser) : null
  } catch {
    loggedInUser = null
  }

  const userRole = loggedInUser?.role || ''

  const [users, setUsers] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [permissions, setPermissions] = useState([])
  const [originalPermissions, setOriginalPermissions] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [loadingPermissions, setLoadingPermissions] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Fetch users
  useEffect(() => {
    async function fetchUsers() {
      try {
        const response = await api.get('/accounts/users/')

        let userList = Array.isArray(response.data)
          ? response.data
          : response.data.users || response.data.results || []

        if (userRole === 'ADMIN') {
          userList = userList.filter(user => user.role === 'STAFF')
        } else if (userRole === 'SYSTEM_ADMIN') {
          userList = userList.filter(
            user => ['ADMIN', 'STAFF'].includes(user.role)
          )
        } else {
          userList = []
        }

        setUsers(userList)

        if (userList.length > 0) {
          const requestedUser = userList.find(
            user => String(user.id) === String(userIdFromUrl)
          )

          setSelectedUserId(
            requestedUser
              ? String(requestedUser.id)
              : String(userList[0].id)
          )
        } else {
          setSelectedUserId('')
        }

      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || 'Unable to load users.'
        )
      } finally {
        setLoadingUsers(false)
      }
    }

    fetchUsers()
  }, [userRole, userIdFromUrl])

  // Fetch selected user's permissions
  useEffect(() => {
    if (!selectedUserId) {
      setPermissions([])
      setOriginalPermissions([])
      return
    }

    async function fetchPermissions() {
      try {
        setLoadingPermissions(true)
        setErrorMessage('')
        setMessage('')

        const response = await api.get(
          `/permissions/user-permissions/${selectedUserId}/`
        )

        const list = response.data.permissions || []

        setPermissions(list)
        setOriginalPermissions(list)

      } catch (error) {
        setPermissions([])
        setOriginalPermissions([])
        setErrorMessage(
          error.response?.data?.message ||
          'Unable to load user permissions.'
        )
      } finally {
        setLoadingPermissions(false)
      }
    }

    fetchPermissions()
  }, [selectedUserId])

  // Handle permission changes
  function handlePermissionChange(id, value) {
    setPermissions(previous =>
      previous.map(permission =>
        permission.permission_id === id
          ? { ...permission, is_granted: value }
          : permission
      )
    )
  }

  // Save permissions
  async function handleSave() {
    try {
      setSaving(true)
      setErrorMessage('')
      setMessage('')

      const changed = permissions.filter(permission => {
        const original = originalPermissions.find(
          item => item.permission_id === permission.permission_id
        )

        return original &&
          original.is_granted !== permission.is_granted
      })

      if (changed.length === 0) {
        setMessage('No permission changes to save.')
        return
      }

      await Promise.all(
        changed.map(permission =>
          api.post('/permissions/user-permission/', {
            user_id: Number(selectedUserId),
            permission_id: permission.permission_id,
            is_granted: permission.is_granted
          })
        )
      )

      const response = await api.get(
        `/permissions/user-permissions/${selectedUserId}/`
      )

      const updated = response.data.permissions || []

      setPermissions(updated)
      setOriginalPermissions(updated)
      setMessage('Permissions updated successfully.')

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        'Unable to update permissions.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Reset permissions
  async function handleReset() {
    try {
      setSaving(true)
      setErrorMessage('')
      setMessage('')

      await api.post(
        `/permissions/user-permissions/${selectedUserId}/reset/`
      )

      const response = await api.get(
        `/permissions/user-permissions/${selectedUserId}/`
      )

      const updated = response.data.permissions || []

      setPermissions(updated)
      setOriginalPermissions(updated)
      setMessage('Permissions reset to role defaults.')

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        'Unable to reset permissions.'
      )
    } finally {
      setSaving(false)
    }
  }

  const selectedUser = users.find(
    user => String(user.id) === selectedUserId
  )

  const hasChanges = permissions.some(permission => {
    const original = originalPermissions.find(
      item => item.permission_id === permission.permission_id
    )

    return original &&
      original.is_granted !== permission.is_granted
  })

  return (
    <div className="permissions-page">

      <div className="permissions-heading">
        <div>
          <span className="permissions-eyebrow">ADMINISTRATION</span>
          <h1>Permissions</h1>
          <p>Control access and permissions for portal users.</p>
        </div>

        <div className="permissions-heading-icon">
          <i className="bi bi-shield-lock"></i>
        </div>
      </div>

      {message && (
        <div className="permissions-alert success">
          <i className="bi bi-check-circle"></i>
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="permissions-alert error">
          <i className="bi bi-exclamation-circle"></i>
          {errorMessage}
        </div>
      )}

      <div className="permissions-user-card">

        <div className="permissions-card-title">
          <div className="permissions-icon">
            <i className="bi bi-person"></i>
          </div>

          <div>
            <h2>Select Account</h2>
            <p>Choose the account whose permissions you want to manage.</p>
          </div>
        </div>

        {loadingUsers ? (
          <p>Loading accounts...</p>
        ) : users.length === 0 ? (
          <p>No accounts available to manage.</p>
        ) : (
          <div className="permissions-user-select">
            <select
              value={selectedUserId}
              onChange={e => setSelectedUserId(e.target.value)}
              disabled={saving}
            >
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.full_name || user.username} ({user.role})
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedUser && (
          <div className="permissions-selected-user">
            <div className="permissions-avatar">
              {(selectedUser.full_name || selectedUser.username || 'U')
                .charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>
                {selectedUser.full_name || selectedUser.username}
              </strong>
              <span>{selectedUser.email} · {selectedUser.role}</span>
            </div>
          </div>
        )}

      </div>

      {selectedUserId && (
        <div className="permissions-main-card">

          <div className="permissions-table-heading">
            <div>
              <h2>Access Permissions</h2>
              <p>Enable or disable individual permissions.</p>
            </div>

            <span className="permissions-count">
              {permissions.filter(item => item.is_granted).length}
              {' / '}
              {permissions.length} Active
            </span>
          </div>

          {loadingPermissions ? (
            <div className="permissions-loading">
              Loading permissions...
            </div>
          ) : (
            <>
              <div className="permissions-table-wrapper">
                <table className="permissions-table">

                  <thead>
                    <tr>
                      <th>Permission</th>
                      <th>Default Access</th>
                      <th>Current Access</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {permissions.map(permission => (
                      <tr key={permission.permission_id}>

                        <td>
                          <strong>{permission.permission_code}</strong>
                        </td>

                        <td>
                          <span className={
                            permission.default_permission
                              ? 'permission-default granted'
                              : 'permission-default denied'
                          }>
                            {permission.default_permission
                              ? 'Granted'
                              : 'Denied'}
                          </span>
                        </td>

                        <td>
                          <label className="permission-switch">
                            <input
                              type="checkbox"
                              checked={permission.is_granted}
                              disabled={saving}
                              onChange={e =>
                                handlePermissionChange(
                                  permission.permission_id,
                                  e.target.checked
                                )
                              }
                            />
                            <span className="permission-slider"></span>
                          </label>
                        </td>

                        <td>
                          <span className={
                            permission.is_granted
                              ? 'permission-status allowed'
                              : 'permission-status blocked'
                          }>
                            {permission.is_granted ? 'Allowed' : 'Denied'}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

              <div className="permissions-footer">

                <button
                  className="permissions-reset-btn"
                  onClick={handleReset}
                  disabled={saving || !selectedUserId}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  Reset to Default
                </button>

                <button
                  className="permissions-save-btn"
                  onClick={handleSave}
                  disabled={saving || !hasChanges}
                >
                  <i className="bi bi-check-lg"></i>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

              </div>
            </>
          )}

        </div>
      )}

    </div>
  )
}

export default Permissions
