
import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import api from '../../services/api'

function Users() {
  const navigate = useNavigate()
  const { user, permissions = [] } = useOutletContext()

  const isSystemAdmin = user.role === 'SYSTEM_ADMIN'
  const isAdmin = user.role === 'ADMIN'

  const hasPermission = (permissionCode) => {
    if (isSystemAdmin) return true

    return permissions.some(
      (item) =>
        item.permission_code === permissionCode &&
        item.is_granted === true
    )
  }

  const canCreateStaff =
    isSystemAdmin || hasPermission('CREATE_STAFF_ACCOUNT')

  const canCreateAdmin =
    isSystemAdmin || hasPermission('CREATE_ADMIN_ACCOUNT')

  const canCreateUser = canCreateStaff || canCreateAdmin
  const canManageUsers = hasPermission('MANAGE_STAFF')

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    role_id: isSystemAdmin ? '2' : '3',
  })

  // Edit states
  const [editingUser, setEditingUser] = useState(null)

  const [editData, setEditData] = useState({
    full_name: '',
    username: '',
    email: '',
  })

  const [updating, setUpdating] = useState(false)
  const [changingStatus, setChangingStatus] = useState(null)

  // Account details view state
  const [viewingUser, setViewingUser] = useState(null)

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const usersPerPage = 10

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/accounts/users/')
      setUsers(response.data)

    } catch (error) {
      console.error('Error fetching users:', error)

      setError(
        error.response?.data?.message ||
        'Unable to load user accounts.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // Adjust available role selection
  useEffect(() => {
    if (formData.role_id === '2' && !canCreateAdmin) {
      setFormData((previous) => ({
        ...previous,
        role_id: canCreateStaff ? '3' : '',
      }))
    } else if (
      formData.role_id === '3' &&
      !canCreateStaff &&
      canCreateAdmin
    ) {
      setFormData((previous) => ({
        ...previous,
        role_id: '2',
      }))
    }
  }, [canCreateAdmin, canCreateStaff])

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, roleFilter, statusFilter])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Create user
  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccessMessage('')

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.')
      return
    }

    const userData = {
      full_name: formData.full_name,
      username: formData.username,
      email: formData.email,
      password: formData.password,
      role_id: Number(formData.role_id),
    }

    try {
      setSubmitting(true)

      const response = await api.post(
        '/accounts/create-user/',
        userData
      )

      setSuccessMessage(
        response.data.message ||
        'User account created successfully.'
      )

      setFormData({
        full_name: '',
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        role_id: canCreateAdmin ? '2' : '3',
      })

      setShowForm(false)

      await fetchUsers()

    } catch (error) {
      console.error('Error creating user:', error)

      const data = error.response?.data

      if (data?.message) {
        setError(data.message)
      } else if (data) {
        const messages = Object.values(data).flat()
        setError(messages.join(' '))
      } else {
        setError('Unable to create user account.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Open edit form
  function handleEdit(item) {
    setEditingUser(item)

    setEditData({
      full_name: item.full_name || '',
      username: item.username || '',
      email: item.email || '',
    })

    setShowForm(false)
    setViewingUser(null)
    setError('')
    setSuccessMessage('')
  }

  // Handle edit input changes
  function handleEditChange(event) {
    const { name, value } = event.target

    setEditData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Update user details
  async function handleUpdate(event) {
    event.preventDefault()

    setError('')
    setSuccessMessage('')

    try {
      setUpdating(true)

      const response = await api.put(
        `/accounts/users/${editingUser.id}/update/`,
        editData
      )

      setSuccessMessage(
        response.data.message ||
        'User details updated successfully.'
      )

      setEditingUser(null)

      await fetchUsers()

    } catch (error) {
      console.error('Error updating user:', error)

      const data = error.response?.data

      if (data?.message) {
        setError(data.message)
      } else if (data) {
        const messages = Object.values(data).flat()
        setError(messages.join(' '))
      } else {
        setError('Unable to update user details.')
      }
    } finally {
      setUpdating(false)
    }
  }

  // Check whether current user can edit this account
  const canEditUser = (item) => {
    if (!canManageUsers) return false

    if (isSystemAdmin) {
      return ['ADMIN', 'STAFF'].includes(item.role)
    }

    if (isAdmin && item.role === 'STAFF') return true

    return false
  }

  // Check whether current user can manage permissions for this account
  const canManageUserPermissions = (item) => {
    if (!canManageUsers) return false

    if (isSystemAdmin) {
      return ['ADMIN', 'STAFF'].includes(item.role)
    }

    if (isAdmin && item.role === 'STAFF') return true

    return false
  }

  // Open permission management for selected user
  function handleManagePermissions(item) {
    navigate(`/dashboard/permissions?user_id=${item.id}`)
  }

  // Activate or deactivate user
  async function handleToggleStatus(item) {
    const action = item.is_active ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this user?`
    )

    if (!confirmed) return

    setError('')
    setSuccessMessage('')
    setChangingStatus(item.id)

    try {
      const response = await api.patch(
        `/accounts/users/${item.id}/toggle-status/`
      )

      setSuccessMessage(
        response.data.message ||
        `User ${action}d successfully.`
      )

      await fetchUsers()

    } catch (error) {
      console.error('Error changing user status:', error)

      setError(
        error.response?.data?.message ||
        `Unable to ${action} user.`
      )
    } finally {
      setChangingStatus(null)
    }
  }

  // Filter users
  const filteredUsers = users.filter((item) => {
    const search = searchTerm.toLowerCase().trim()

    const matchesSearch =
      item.full_name?.toLowerCase().includes(search) ||
      item.username?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search)

    const matchesRole =
      roleFilter === 'ALL' || item.role === roleFilter

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && item.is_active) ||
      (statusFilter === 'INACTIVE' && !item.is_active)

    return matchesSearch && matchesRole && matchesStatus
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage)

  const indexOfLastUser = currentPage * usersPerPage
  const indexOfFirstUser = indexOfLastUser - usersPerPage

  const currentUsers = filteredUsers.slice(
    indexOfFirstUser,
    indexOfLastUser
  )

  // Clear filters
  function clearFilters() {
    setSearchTerm('')
    setRoleFilter('ALL')
    setStatusFilter('ALL')
    setCurrentPage(1)
  }

  return (
    <div className="admin-users-page">

      <div className="admin-page-heading">
        <div>
          <h2>Users</h2>
          {isSystemAdmin && <p>View and manage Admin and Staff accounts.</p>}
        </div>

        {canCreateUser && (
          <button
            className="admin-create-btn"
            onClick={() => {
              setShowForm(!showForm)
              setEditingUser(null)
              setError('')
              setSuccessMessage('')
            }}
          >
            {showForm ? 'Cancel' : '+ Create User'}
          </button>
        )}
      </div>

      {successMessage && (
        <div className="admin-success">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="admin-error-message">
          {error}
        </div>
      )}

      {/* Create User Form */}
      {showForm && canCreateUser && (
        <div className="admin-users-card admin-create-form-card">

          <h4>Create New User</h4>

          <form onSubmit={handleSubmit}>
            <div className="admin-form-grid">

              <div className="admin-form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  maxLength={120}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter username"
                  maxLength={150}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Role</label>
                <select
                  name="role_id"
                  value={formData.role_id}
                  onChange={handleChange}
                  required
                >
                  {canCreateAdmin && (
                    <option value="2">Admin</option>
                  )}

                  {canCreateStaff && (
                    <option value="3">Staff</option>
                  )}
                </select>
              </div>

              <div className="admin-form-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="admin-create-btn"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Account'}
            </button>
          </form>
        </div>
      )}

      {/* Edit User Form */}
      {editingUser && (
        <div className="admin-users-card admin-create-form-card">

          <h4>Edit User Details</h4>

          <form onSubmit={handleUpdate}>
            <div className="admin-form-grid">

              <div className="admin-form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={editData.full_name}
                  onChange={handleEditChange}
                  maxLength={120}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={editData.username}
                  onChange={handleEditChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleEditChange}
                  required
                />
              </div>

            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-create-btn"
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="admin-cancel-btn"
                onClick={() => setEditingUser(null)}
                disabled={updating}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* User List */}
      <div className="admin-users-card">

        <div className="admin-users-card-header">
          <h4>User Accounts</h4>
          <span>{filteredUsers.length} of {users.length} Accounts</span>
        </div>

        {/* Search and Filters */}
        <div className="admin-user-filters">

          <div className="admin-form-group">
            <label>Search Users</label>
            <input
              type="text"
              placeholder="Search name, username or email..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-form-group">
            <label>Filter by Role</label>
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="STAFF">Staff</option>
            </select>
          </div>

          <div className="admin-form-group">
            <label>Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            className="admin-cancel-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p className="admin-message">Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="admin-message">
            No matching user accounts found.
          </p>
        ) : (
          <>
            <div className="table-responsive">
              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentUsers.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>

                      <td>
                        <button
                          type="button"
                          className="admin-user-name-btn"
                          onClick={() => setViewingUser(item)}
                        >
                          {item.full_name}
                        </button>
                      </td>

                      <td>{item.username}</td>
                      <td>{item.email}</td>

                      <td>
                        <span className="admin-role-badge">
                          {item.role}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            item.is_active
                              ? 'admin-status-active'
                              : 'admin-status-inactive'
                          }
                        >
                          {item.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td>
                        {canEditUser(item) || canManageUserPermissions(item) ? (
                          <div className="admin-form-actions">

                            {canEditUser(item) && (
                              <>
                                <button
                                  type="button"
                                  className="admin-edit-btn"
                                  onClick={() => handleEdit(item)}
                                >
                                  <i className="bi bi-pencil-square"></i> Edit
                                </button>

                                <button
                                  type="button"
                                  className="admin-status-btn"
                                  onClick={() => handleToggleStatus(item)}
                                  disabled={changingStatus === item.id}
                                >
                                  {changingStatus === item.id
                                    ? 'Please wait...'
                                    : item.is_active
                                      ? 'Deactivate'
                                      : 'Activate'}
                                </button>
                              </>
                            )}

                            {canManageUserPermissions(item) && (
                              <button
                                type="button"
                                className="admin-edit-btn"
                                onClick={() => handleManagePermissions(item)}
                              >
                                <i className="bi bi-shield-lock"></i> Permissions
                              </button>
                            )}

                          </div>
                        ) : (
                          <span>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="admin-pagination">

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((previous) => previous - 1)
                  }
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((previous) => previous + 1)
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>

              </div>
            )}
          </>
        )}
      </div>

      {/* Account Details Modal */}
      {viewingUser && (
        <div
          className="admin-modal-overlay"
          onClick={() => setViewingUser(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-modal-header">
              <h2>Account Details</h2>

              <button
                type="button"
                onClick={() => setViewingUser(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="admin-user-details">
              <p>
                <strong>Full Name:</strong> {viewingUser.full_name}
              </p>

              <p>
                <strong>Username:</strong> {viewingUser.username}
              </p>

              <p>
                <strong>Email:</strong> {viewingUser.email}
              </p>

              <p>
                <strong>Role:</strong> {viewingUser.role}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                {viewingUser.is_active ? 'Active' : 'Inactive'}
              </p>
            </div>

            <button
              type="button"
              className="admin-cancel-btn"
              onClick={() => setViewingUser(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  )
}

export default Users
