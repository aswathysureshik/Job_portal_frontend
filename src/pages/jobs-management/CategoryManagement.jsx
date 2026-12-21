
import { useEffect, useState } from 'react'
import api from '../../services/api'

function CategoryManagement() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/jobs/categories/')

      const data = response.data

      setCategories(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError('Unable to load categories.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const activeCount = categories.filter(
    category => category.is_active
  ).length

  const inactiveCount = categories.length - activeCount

  const filteredCategories = categories.filter(category =>
    category.name?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!name.trim()) {
      setError('Please enter a category name.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        name: name.trim()
      }

      if (editingId) {
        await api.patch(
          `/jobs/categories/${editingId}/`,
          payload
        )

        setSuccess('Category updated successfully.')
      } else {
        await api.post('/jobs/categories/', payload)

        setSuccess('Category added successfully.')
      }

      setName('')
      setEditingId(null)

      await fetchCategories()
    } catch (err) {
      setError(
        err.response?.data?.name?.[0] ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to save category.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category) => {
    setName(category.name)
    setEditingId(category.id)
    setError('')
    setSuccess('')
  }

  const handleToggleStatus = async (category) => {
    const action = category.is_active ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`
    )

    if (!confirmed) return

    setTogglingId(category.id)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/jobs/categories/${category.id}/toggle-status/`
      )

      setSuccess(`Category ${action}d successfully.`)

      await fetchCategories()
    } catch (err) {
      setError('Unable to change category status.')
    } finally {
      setTogglingId(null)
    }
  }

  const handleCancel = () => {
    setName('')
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  return (
    <div className="master-management category-management">

      {/* Page Heading */}
      <div className="master-management-heading">
        <h2>Category Management</h2>
        <p>
          Create and manage categories used to organize jobs.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="category-summary-grid">

        <div className="category-summary-card">
          <div className="category-summary-icon total">
            <i className="bi bi-grid"></i>
          </div>
          <div>
            <p>Total Categories</p>
            <h3>{categories.length}</h3>
          </div>
        </div>

        <div className="category-summary-card">
          <div className="category-summary-icon active">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <p>Active Categories</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="category-summary-card">
          <div className="category-summary-icon inactive">
            <i className="bi bi-pause-circle"></i>
          </div>
          <div>
            <p>Inactive Categories</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      {/* Add / Edit Category */}
      <div className="master-management-card">

        <div className="category-form-heading">
          <div>
            <h3>
              {editingId ? 'Update Category' : 'Add New Category'}
            </h3>
            <p>
              {editingId
                ? 'Update the selected category name.'
                : 'Enter a category name to organize your jobs.'}
            </p>
          </div>

          {editingId && (
            <span className="category-edit-indicator">
              <i className="bi bi-pencil-square"></i>
              Editing Category
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="category-form">

          <div className="master-management-field category-name-field">
            <label>Category Name *</label>

            <input
              type="text"
              placeholder="Example: Software Development"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="category-form-actions">

            <button
              type="submit"
              disabled={saving}
              className="master-management-primary-button"
            >
              {saving ? (
                <>
                  <i className="bi bi-arrow-repeat"></i>
                  Saving...
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg"></i>
                  {editingId ? 'Update Category' : 'Add Category'}
                </>
              )}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="master-management-secondary-button"
              >
                <i className="bi bi-x-lg"></i>
                Cancel
              </button>
            )}

          </div>

        </form>

        {error && (
          <div className="category-message error">
            <i className="bi bi-exclamation-circle"></i>
            {error}
          </div>
        )}

        {success && (
          <div className="category-message success">
            <i className="bi bi-check-circle"></i>
            {success}
          </div>
        )}

      </div>

      {/* Categories List */}
      <div className="master-management-list-card">

        <div className="category-list-heading">

          <div>
            <h3>Categories List</h3>
            <p>View and manage all job categories.</p>
          </div>

          <span className="master-management-count">
            {filteredCategories.length} Records
          </span>

        </div>

        {/* Search */}
        <div className="category-search-wrapper">

          <i className="bi bi-search"></i>

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              title="Clear search"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          )}

        </div>

        <div className="master-management-table-wrapper">

          <table className="master-management-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="4" className="master-management-empty">
                    <i className="bi bi-arrow-repeat"></i>
                    Loading categories...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="4" className="master-management-empty">
                    <i className="bi bi-grid"></i>
                    <p>
                      {search
                        ? 'No categories match your search.'
                        : 'No categories added yet.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCategories.map(category => (
                  <tr key={category.id}>

                    <td>#{category.id}</td>

                    <td>
                      <div className="category-table-name">
                        <div className="category-table-icon">
                          <i className="bi bi-grid"></i>
                        </div>

                        <strong>{category.name}</strong>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`master-management-status ${
                          category.is_active ? 'active' : 'inactive'
                        }`}
                      >
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td>
                      <div className="master-management-actions">

                        <button
                          type="button"
                          className="master-management-edit-button"
                          onClick={() => handleEdit(category)}
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className="master-management-toggle-button"
                          disabled={togglingId === category.id}
                          onClick={() => handleToggleStatus(category)}
                        >
                          {togglingId === category.id ? (
                            'Please wait...'
                          ) : category.is_active ? (
                            <>
                              <i className="bi bi-pause-circle"></i>
                              Deactivate
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-circle"></i>
                              Activate
                            </>
                          )}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default CategoryManagement
