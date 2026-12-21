
import { useEffect, useState } from 'react'
import api from '../../services/api'

function LocationManagement() {
  const [locations, setLocations] = useState([])

  const [name, setName] = useState('')
  const [state, setState] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchLocations = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/jobs/locations/')

      const data = response.data

      setLocations(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError('Unable to load locations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const activeCount = locations.filter(
    location => location.is_active
  ).length

  const inactiveCount = locations.length - activeCount

  const filteredLocations = locations.filter(location => {
    const searchText = search.toLowerCase()

    return (
      location.name?.toLowerCase().includes(searchText) ||
      location.state?.toLowerCase().includes(searchText)
    )
  })

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!name.trim() || !state.trim()) {
      setError('Please enter both location and state.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        name: name.trim(),
        state: state.trim()
      }

      if (editingId) {
        await api.patch(
          `/jobs/locations/${editingId}/`,
          payload
        )

        setSuccess('Location updated successfully.')
      } else {
        await api.post('/jobs/locations/', payload)

        setSuccess('Location added successfully.')
      }

      setName('')
      setState('')
      setEditingId(null)

      await fetchLocations()
    } catch (err) {
      setError(
        err.response?.data?.name?.[0] ||
        err.response?.data?.state?.[0] ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to save location.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (location) => {
    setName(location.name)
    setState(location.state)
    setEditingId(location.id)

    setError('')
    setSuccess('')
  }

  const handleToggleStatus = async (location) => {
    const action = location.is_active ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${location.name}, ${location.state}?`
    )

    if (!confirmed) return

    setTogglingId(location.id)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/jobs/locations/${location.id}/toggle-status/`
      )

      setSuccess(`Location ${action}d successfully.`)

      await fetchLocations()
    } catch (err) {
      setError('Unable to change location status.')
    } finally {
      setTogglingId(null)
    }
  }

  const handleCancel = () => {
    setName('')
    setState('')
    setEditingId(null)

    setError('')
    setSuccess('')
  }

  return (
    <div className="master-management location-management">

      {/* Page Heading */}
      <div className="master-management-heading">
        <h2>Location Management</h2>
        <p>
          Add and manage the locations available for jobs.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="location-summary-grid">

        <div className="location-summary-card">
          <div className="location-summary-icon total">
            <i className="bi bi-geo-alt"></i>
          </div>
          <div>
            <p>Total Locations</p>
            <h3>{locations.length}</h3>
          </div>
        </div>

        <div className="location-summary-card">
          <div className="location-summary-icon active">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <p>Active Locations</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="location-summary-card">
          <div className="location-summary-icon inactive">
            <i className="bi bi-pause-circle"></i>
          </div>
          <div>
            <p>Inactive Locations</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      {/* Add / Edit Location */}
      <div className="master-management-card">

        <div className="location-form-heading">

          <div>
            <h3>
              {editingId ? 'Update Location' : 'Add New Location'}
            </h3>

            <p>
              {editingId
                ? 'Update the selected location details.'
                : 'Enter a location and its state to add a new record.'}
            </p>
          </div>

          {editingId && (
            <span className="location-edit-indicator">
              <i className="bi bi-pencil-square"></i>
              Editing Location
            </span>
          )}

        </div>

        <form onSubmit={handleSubmit} className="location-form">

          <div className="master-management-field location-form-field">
            <label>Location Name *</label>

            <input
              type="text"
              placeholder="Example: Kochi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="master-management-field location-form-field">
            <label>State *</label>

            <input
              type="text"
              placeholder="Example: Kerala"
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
            />
          </div>

          <div className="location-form-actions">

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
                  {editingId ? 'Update Location' : 'Add Location'}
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
          <div className="location-message error">
            <i className="bi bi-exclamation-circle"></i>
            {error}
          </div>
        )}

        {success && (
          <div className="location-message success">
            <i className="bi bi-check-circle"></i>
            {success}
          </div>
        )}

      </div>

      {/* Locations List */}
      <div className="master-management-list-card">

        <div className="location-list-heading">

          <div>
            <h3>Locations List</h3>
            <p>View and manage all available job locations.</p>
          </div>

          <span className="master-management-count">
            {filteredLocations.length} Records
          </span>

        </div>

        {/* Search */}
        <div className="location-search-wrapper">

          <i className="bi bi-search"></i>

          <input
            type="text"
            placeholder="Search by location or state..."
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
                <th>Location</th>
                <th>State</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="5" className="master-management-empty">
                    <i className="bi bi-arrow-repeat"></i>
                    Loading locations...
                  </td>
                </tr>
              ) : filteredLocations.length === 0 ? (
                <tr>
                  <td colSpan="5" className="master-management-empty">
                    <i className="bi bi-geo-alt"></i>
                    <p>
                      {search
                        ? 'No locations match your search.'
                        : 'No locations added yet.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLocations.map(location => (
                  <tr key={location.id}>

                    <td>#{location.id}</td>

                    <td>
                      <div className="location-table-name">
                        <div className="location-table-icon">
                          <i className="bi bi-geo-alt"></i>
                        </div>

                        <strong>{location.name}</strong>
                      </div>
                    </td>

                    <td>{location.state}</td>

                    <td>
                      <span
                        className={`master-management-status ${
                          location.is_active ? 'active' : 'inactive'
                        }`}
                      >
                        {location.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td>
                      <div className="master-management-actions">

                        <button
                          type="button"
                          className="master-management-edit-button"
                          onClick={() => handleEdit(location)}
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className="master-management-toggle-button"
                          disabled={togglingId === location.id}
                          onClick={() => handleToggleStatus(location)}
                        >
                          {togglingId === location.id ? (
                            'Please wait...'
                          ) : location.is_active ? (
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

export default LocationManagement
