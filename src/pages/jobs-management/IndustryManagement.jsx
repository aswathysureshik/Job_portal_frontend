
import { useEffect, useState } from 'react'
import api from '../../services/api'

function IndustryManagement() {
  const [industries, setIndustries] = useState([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchIndustries = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/jobs/industries/')

      const data = response.data

      setIndustries(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError('Unable to load industries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIndustries()
  }, [])

  const activeCount = industries.filter(
    industry => industry.is_active
  ).length

  const inactiveCount = industries.length - activeCount

  const filteredIndustries = industries.filter(industry =>
    industry.name?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!name.trim()) {
      setError('Please enter an industry name.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        name: name.trim()
      }

      if (editingId) {
        await api.patch(
          `/jobs/industries/${editingId}/`,
          payload
        )

        setSuccess('Industry updated successfully.')
      } else {
        await api.post('/jobs/industries/', payload)

        setSuccess('Industry added successfully.')
      }

      setName('')
      setEditingId(null)

      await fetchIndustries()
    } catch (err) {
      setError(
        err.response?.data?.name?.[0] ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to save industry.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (industry) => {
    setName(industry.name)
    setEditingId(industry.id)
    setError('')
    setSuccess('')
  }

  const handleToggleStatus = async (industry) => {
    const action = industry.is_active ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${industry.name}"?`
    )

    if (!confirmed) return

    setTogglingId(industry.id)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/jobs/industries/${industry.id}/toggle-status/`
      )

      setSuccess(`Industry ${action}d successfully.`)

      await fetchIndustries()
    } catch (err) {
      setError('Unable to change industry status.')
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
    <div className="master-management industry-management">

      {/* Page Heading */}
      <div className="master-management-heading">
        <h2>Industry Management</h2>
        <p>
          Organize and manage the industries associated with companies.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="industry-summary-grid">

        <div className="industry-summary-card">
          <div className="industry-summary-icon total">
            <i className="bi bi-diagram-3"></i>
          </div>
          <div>
            <p>Total Industries</p>
            <h3>{industries.length}</h3>
          </div>
        </div>

        <div className="industry-summary-card">
          <div className="industry-summary-icon active">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <p>Active Industries</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="industry-summary-card">
          <div className="industry-summary-icon inactive">
            <i className="bi bi-pause-circle"></i>
          </div>
          <div>
            <p>Inactive Industries</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      {/* Add / Edit Form */}
      <div className="master-management-card">

        <div className="industry-form-heading">
          <div>
            <h3>
              {editingId ? 'Update Industry' : 'Add New Industry'}
            </h3>
            <p>
              {editingId
                ? 'Update the selected industry name.'
                : 'Add an industry to organize companies.'}
            </p>
          </div>

          {editingId && (
            <span className="industry-edit-indicator">
              <i className="bi bi-pencil-square"></i>
              Editing Industry
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="industry-form">

          <div className="master-management-field industry-name-field">
            <label>Industry Name *</label>

            <input
              type="text"
              placeholder="Example: Information Technology"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="industry-form-actions">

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
                  {editingId ? 'Update Industry' : 'Add Industry'}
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
          <div className="industry-message error">
            <i className="bi bi-exclamation-circle"></i>
            {error}
          </div>
        )}

        {success && (
          <div className="industry-message success">
            <i className="bi bi-check-circle"></i>
            {success}
          </div>
        )}

      </div>

      {/* Industries List */}
      <div className="master-management-list-card">

        <div className="industry-list-heading">

          <div>
            <h3>Industries List</h3>
            <p>View and manage all available industries.</p>
          </div>

          <span className="master-management-count">
            {filteredIndustries.length} Records
          </span>

        </div>

        {/* Search */}
        <div className="industry-search-wrapper">

          <i className="bi bi-search"></i>

          <input
            type="text"
            placeholder="Search industries..."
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
                <th>Industry Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="4" className="master-management-empty">
                    <i className="bi bi-arrow-repeat"></i>
                    Loading industries...
                  </td>
                </tr>
              ) : filteredIndustries.length === 0 ? (
                <tr>
                  <td colSpan="4" className="master-management-empty">
                    <i className="bi bi-diagram-3"></i>
                    <p>
                      {search
                        ? 'No industries match your search.'
                        : 'No industries added yet.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredIndustries.map(industry => (
                  <tr key={industry.id}>

                    <td>#{industry.id}</td>

                    <td>
                      <div className="industry-table-name">
                        <div className="industry-table-icon">
                          <i className="bi bi-diagram-3"></i>
                        </div>

                        <strong>{industry.name}</strong>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`master-management-status ${
                          industry.is_active ? 'active' : 'inactive'
                        }`}
                      >
                        {industry.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td>
                      <div className="master-management-actions">

                        <button
                          type="button"
                          className="master-management-edit-button"
                          onClick={() => handleEdit(industry)}
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className="master-management-toggle-button"
                          disabled={togglingId === industry.id}
                          onClick={() => handleToggleStatus(industry)}
                        >
                          {togglingId === industry.id ? (
                            'Please wait...'
                          ) : industry.is_active ? (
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

export default IndustryManagement
