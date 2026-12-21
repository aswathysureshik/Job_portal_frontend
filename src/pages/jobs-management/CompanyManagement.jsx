
import { useEffect, useState } from 'react'
import api from '../../services/api'

const initialForm = {
  name: '',
  industry: '',
  location: '',
  description: '',
  website: '',
  address: '',
  contact_email: '',
  phone: '',
  show_name: true,
  shown_as: '',
  show_location: true,
  show_description: true,
  show_website: true,
  show_address: true,
  show_contact_email: true,
  show_phone: true
}

function CompanyManagement() {
  const [companies, setCompanies] = useState([])
  const [industries, setIndustries] = useState([])
  const [formData, setFormData] = useState(initialForm)

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [companyResponse, industryResponse] = await Promise.all([
        api.get('/jobs/companies/'),
        api.get('/jobs/industries/')
      ])

      const companyData = companyResponse.data
      const industryData = industryResponse.data

      setCompanies(
        Array.isArray(companyData)
          ? companyData
          : companyData.results || []
      )

      setIndustries(
        Array.isArray(industryData)
          ? industryData
          : industryData.results || []
      )
    } catch (err) {
      setError('Unable to load companies or industries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const activeCompanies = companies.filter(
    company => company.is_active
  ).length

  const inactiveCompanies = companies.length - activeCompanies

  const filteredCompanies = companies.filter(company => {
    const industryName =
      industries.find(
        item => Number(item.id) === Number(company.industry)
      )?.name || ''

    const searchText = search.trim().toLowerCase()

    return (
      company.name?.toLowerCase().includes(searchText) ||
      industryName.toLowerCase().includes(searchText) ||
      company.location?.toLowerCase().includes(searchText)
    )
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleAdd = () => {
    setFormData({ ...initialForm })
    setEditingId(null)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const handleEdit = (company) => {
    setFormData({
      ...initialForm,
      ...company,
      industry: company.industry || ''
    })

    setEditingId(company.id)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    if (!formData.name.trim()) {
      setError('Company name is required.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        industry: formData.industry || null
      }

      const isEditing = Boolean(editingId)

      if (isEditing) {
        await api.patch(
          `/jobs/companies/${editingId}/`,
          payload
        )
      } else {
        await api.post('/jobs/companies/', payload)
      }

      setFormData({ ...initialForm })
      setEditingId(null)
      setShowForm(false)

      setSuccess(
        isEditing
          ? 'Company updated successfully.'
          : 'Company added successfully.'
      )

      await fetchData()
    } catch (err) {
      const responseData = err.response?.data

      setError(
        responseData?.name?.[0] ||
        responseData?.industry?.[0] ||
        responseData?.detail ||
        responseData?.message ||
        'Unable to save company. Please check the entered details.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (company) => {
    if (togglingId !== null) return

    const action = company.is_active ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${company.name}?`
    )

    if (!confirmed) return

    setTogglingId(company.id)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/jobs/companies/${company.id}/toggle-status/`
      )

      setSuccess(`Company ${action}d successfully.`)
      await fetchData()
    } catch (err) {
      setError('Unable to change company status.')
    } finally {
      setTogglingId(null)
    }
  }

  const handleCancel = () => {
    setFormData({ ...initialForm })
    setEditingId(null)
    setShowForm(false)
    setError('')
    setSuccess('')
  }

  const getIndustryName = (industryId) => {
    return (
      industries.find(
        item => Number(item.id) === Number(industryId)
      )?.name || '-'
    )
  }

  return (
    <div className="master-management company-management">

      {/* Page Heading */}
      <div className="master-management-heading">

        <div>
          <h2>Company Management</h2>
          <p>
            Add and manage companies for which job opportunities are posted.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="master-management-primary-button"
            onClick={handleAdd}
          >
            <i className="bi bi-plus-lg"></i>
            Add Company
          </button>
        )}

      </div>

      {/* Summary Cards */}
      <div className="company-summary-grid">

        <div className="company-summary-card">
          <div className="company-summary-icon total">
            <i className="bi bi-buildings"></i>
          </div>
          <div>
            <p>Total Companies</p>
            <h3>{companies.length}</h3>
          </div>
        </div>

        <div className="company-summary-card">
          <div className="company-summary-icon active">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <p>Active Companies</p>
            <h3>{activeCompanies}</h3>
          </div>
        </div>

        <div className="company-summary-card">
          <div className="company-summary-icon inactive">
            <i className="bi bi-pause-circle"></i>
          </div>
          <div>
            <p>Inactive Companies</p>
            <h3>{inactiveCompanies}</h3>
          </div>
        </div>

      </div>

      {/* Success Message */}
      {success && !showForm && (
        <div className="company-message success">
          <i className="bi bi-check-circle"></i>
          {success}
        </div>
      )}

      {/* Company Form */}
      {showForm && (
        <div className="master-management-card">

          <div className="company-form-heading">
            <div>
              <h3>
                {editingId ? 'Update Company' : 'Add New Company'}
              </h3>
              <p>
                {editingId
                  ? 'Update the company information below.'
                  : 'Enter the company details to add a new company.'}
              </p>
            </div>

            {editingId && (
              <span className="company-edit-indicator">
                <i className="bi bi-pencil-square"></i>
                Editing Company
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit}>

            <div className="company-form-grid">

              <div className="master-management-field">
                <label>Company Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                />
              </div>

              <div className="master-management-field">
                <label>Industry</label>
                <select
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                >
                  <option value="">Select Industry</option>

                  {industries
                    .filter(item => item.is_active)
                    .map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="master-management-field">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location || ''}
                  onChange={handleChange}
                  placeholder="Example: Kochi, Kerala"
                />
              </div>

              <div className="master-management-field">
                <label>Website</label>
                <input
                  type="url"
                  name="website"
                  value={formData.website || ''}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />
              </div>

              <div className="master-management-field">
                <label>Contact Email</label>
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email || ''}
                  onChange={handleChange}
                  placeholder="company@example.com"
                />
              </div>

              <div className="master-management-field">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="master-management-field">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  placeholder="Enter company address"
                />
              </div>

              <div className="master-management-field">
                <label>Shown As</label>
                <input
                  type="text"
                  name="shown_as"
                  value={formData.shown_as || ''}
                  onChange={handleChange}
                  placeholder="Example: Leading IT Company"
                />
              </div>

            </div>

            <div className="master-management-field company-description">
              <label>Company Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                placeholder="Enter company description"
                rows="4"
              />
            </div>

            {/* Public Visibility Settings */}
            <div className="company-public-settings">

              <h3>
                <i className="bi bi-eye"></i>
                Public Company Information
              </h3>

              <p>
                Choose which company details can be displayed publicly
                when applicants view job opportunities.
              </p>

              <div className="company-checkbox-grid">

                {[
                  ['show_name', 'Show company name'],
                  ['show_location', 'Show location'],
                  ['show_description', 'Show description'],
                  ['show_website', 'Show website'],
                  ['show_address', 'Show address'],
                  ['show_contact_email', 'Show contact email'],
                  ['show_phone', 'Show phone']
                ].map(([key, label]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      name={key}
                      checked={Boolean(formData[key])}
                      onChange={handleChange}
                    />
                    <span>{label}</span>
                  </label>
                ))}

              </div>

            </div>

            {error && (
              <div className="company-message error">
                <i className="bi bi-exclamation-circle"></i>
                {error}
              </div>
            )}

            <div className="company-form-actions">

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
                    {editingId ? 'Update Company' : 'Save Company'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="master-management-secondary-button"
              >
                <i className="bi bi-x-lg"></i>
                Cancel
              </button>

            </div>

          </form>

        </div>
      )}

      {/* Companies List */}
      {!showForm && (
        <div className="master-management-list-card">

          <div className="company-list-heading">

            <div>
              <h3>Companies List</h3>
              <p>View and manage all registered companies.</p>
            </div>

            <span className="master-management-count">
              {filteredCompanies.length} Records
            </span>

          </div>

          {/* Search */}
          <div className="company-search-wrapper">
            <i className="bi bi-search"></i>

            <input
              type="text"
              placeholder="Search company, industry or location..."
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

          {error && (
            <div className="company-message error">
              <i className="bi bi-exclamation-circle"></i>
              {error}
            </div>
          )}

          <div className="master-management-table-wrapper">

            <table className="master-management-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company</th>
                  <th>Industry</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="6" className="master-management-empty">
                      <i className="bi bi-arrow-repeat"></i>
                      Loading companies...
                    </td>
                  </tr>
                ) : filteredCompanies.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="master-management-empty">
                      <i className="bi bi-building"></i>
                      <p>
                        {search
                          ? 'No companies match your search.'
                          : 'No companies added yet.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCompanies.map(company => (
                    <tr key={company.id}>

                      <td>#{company.id}</td>

                      <td>
                        <div className="company-table-name">
                          <div className="company-table-icon">
                            <i className="bi bi-building"></i>
                          </div>

                          <strong>{company.name}</strong>
                        </div>
                      </td>

                      <td>
                        {getIndustryName(company.industry)}
                      </td>

                      <td>
                        {company.location || '-'}
                      </td>

                      <td>
                        <span
                          className={`master-management-status ${
                            company.is_active ? 'active' : 'inactive'
                          }`}
                        >
                          {company.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td>
                        <div className="master-management-actions">

                          <button
                            type="button"
                            className="master-management-edit-button"
                            onClick={() => handleEdit(company)}
                          >
                            <i className="bi bi-pencil"></i>
                            Edit
                          </button>

                          <button
                            type="button"
                            className="master-management-toggle-button"
                            disabled={togglingId === company.id}
                            onClick={() => handleToggleStatus(company)}
                          >
                            {togglingId === company.id ? (
                              'Please wait...'
                            ) : company.is_active ? (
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
      )}

    </div>
  )
}

export default CompanyManagement
