
import { useEffect, useState } from 'react'
import api from '../../services/api'
import JobForm from './JobForm'

function JobList() {

  const [jobs, setJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  const [selectedJob, setSelectedJob] = useState(null)
  const [actionLoading, setActionLoading] = useState('')

  const [search, setSearch] = useState('')
  const [companyFilter, setCompanyFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [
        jobResponse,
        companyResponse,
        categoryResponse,
        locationResponse
      ] = await Promise.all([
        api.get('/jobs/jobs/'),
        api.get('/jobs/companies/'),
        api.get('/jobs/categories/'),
        api.get('/jobs/locations/')
      ])

      setJobs(
        Array.isArray(jobResponse.data)
          ? jobResponse.data
          : jobResponse.data.results || []
      )

      setCompanies(
        Array.isArray(companyResponse.data)
          ? companyResponse.data
          : companyResponse.data.results || []
      )

      setCategories(
        Array.isArray(categoryResponse.data)
          ? categoryResponse.data
          : categoryResponse.data.results || []
      )

      setLocations(
        Array.isArray(locationResponse.data)
          ? locationResponse.data
          : locationResponse.data.results || []
      )

      setError('')

    } catch (error) {
      setError(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Unable to load job details.'
      )
    } finally {
      setLoading(false)
    }
  }

  function getCompanyName(companyId) {
    const company = companies.find(
      item => Number(item.id) === Number(companyId)
    )

    return company ? company.name : `Company #${companyId}`
  }

  function getCategoryName(categoryId) {
    const category = categories.find(
      item => Number(item.id) === Number(categoryId)
    )

    return category ? category.name : '-'
  }

  function getLocationNames(job) {
    if (!Array.isArray(job.locations) || job.locations.length === 0) {
      return 'No locations available'
    }

    return job.locations.map(item => {

      const locationId =
        typeof item === 'object' ? item.location : item

      const location = locations.find(
        loc => Number(loc.id) === Number(locationId)
      )

      return location
        ? `${location.name}, ${location.state}`
        : `Location #${locationId}`

    }).join(', ')
  }

  const filteredJobs = jobs.filter(job => {

    const matchesSearch = job.title
      ?.toLowerCase()
      .includes(search.toLowerCase())

    const matchesCompany =
      !companyFilter ||
      Number(job.company) === Number(companyFilter)

    const matchesStatus =
      !statusFilter || job.status === statusFilter

    return matchesSearch && matchesCompany && matchesStatus
  })

  const openJobs = jobs.filter(
    job => job.status === 'OPEN'
  ).length

  const draftJobs = jobs.filter(
    job => job.status === 'DRAFT'
  ).length

  const closedJobs = jobs.filter(
    job => job.status === 'CLOSED'
  ).length

  function clearFilters() {
    setSearch('')
    setCompanyFilter('')
    setStatusFilter('')
  }

  function handleSuccess() {
    setShowForm(false)
    setShowDetails(false)
    setSelectedJob(null)
    setLoading(true)
    fetchData()
  }

  function handleEdit(job) {
    setSelectedJob(job)
    setShowDetails(false)
    setShowForm(true)
  }

  function handleView(job) {
    setSelectedJob(job)
    setShowDetails(true)
  }

  function handleAdd() {
    setSelectedJob(null)
    setShowForm(true)
  }

  async function handleJobAction(job, action) {

    const actionLabels = {
      publish: 'publish',
      close: 'close',
      reopen: 'reopen'
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabels[action]} "${job.title}"?`
    )

    if (!confirmed) return

    setActionLoading(`${job.id}-${action}`)
    setActionError('')

    try {
      await api.patch(`/jobs/jobs/${job.id}/${action}/`)
      await fetchData()

    } catch (error) {
      setActionError(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Unable to update job status.'
      )
    } finally {
      setActionLoading('')
    }
  }

  function getStatusClass(status) {
    if (status === 'OPEN') return 'job-status-open'
    if (status === 'CLOSED') return 'job-status-closed'
    return 'job-status-draft'
  }

  function formatEmploymentType(type) {
    if (!type) return '-'

    return type
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  function formatWorkMode(mode) {
    if (!mode) return '-'

    return mode
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  function formatEducation(education) {
    if (!education) return '-'

    return education
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  function formatSalary(value) {
    if (value === null || value === undefined || value === '') {
      return '-'
    }

    return Number(value).toLocaleString('en-IN')
  }

  return (

    <div className="job-list">

      {/* JOB DETAILS */}

      {showDetails && selectedJob ? (

        <div className="job-details-container">

          <div className="job-details-heading">

            <div>
              <h2>Job Details</h2>
              <p>Complete information about this job posting.</p>
            </div>

            <button
              className="job-details-back-button"
              onClick={() => {
                setShowDetails(false)
                setSelectedJob(null)
              }}
            >
              <i className="bi bi-arrow-left"></i>
              Back to Jobs
            </button>

          </div>

          <div className="job-details-card">

            <div className="job-details-title-section">

              <div>
                <h2>{selectedJob.title}</h2>
                <p>{getCompanyName(selectedJob.company)}</p>
              </div>

              <span className={getStatusClass(selectedJob.status)}>
                {selectedJob.status}
              </span>

            </div>

            <div className="job-details-grid">

              <div>
                <label>Company</label>
                <p>{getCompanyName(selectedJob.company)}</p>
              </div>

              <div>
                <label>Category</label>
                <p>{getCategoryName(selectedJob.category)}</p>
              </div>

              <div>
                <label>Employment Type</label>
                <p>{formatEmploymentType(selectedJob.employment_type)}</p>
              </div>

              <div>
                <label>Work Mode</label>
                <p>{formatWorkMode(selectedJob.work_mode)}</p>
              </div>

              <div>
                <label>Number of Openings</label>
                <p>{selectedJob.openings}</p>
              </div>

              <div>
                <label>Minimum Education</label>
                <p>{formatEducation(selectedJob.min_education)}</p>
              </div>

              <div>
                <label>Minimum Experience</label>
                <p>
                  {selectedJob.experience_min ?? '-'}
                  {selectedJob.experience_min !== null &&
                    selectedJob.experience_min !== undefined
                    ? ' years'
                    : ''}
                </p>
              </div>

              <div>
                <label>Maximum Experience</label>
                <p>
                  {selectedJob.experience_max ?? '-'}
                  {selectedJob.experience_max !== null &&
                    selectedJob.experience_max !== undefined
                    ? ' years'
                    : ''}
                </p>
              </div>

              <div>
                <label>Minimum Salary</label>
                <p>
                  {selectedJob.salary_hidden
                    ? 'Hidden'
                    : formatSalary(selectedJob.salary_min)}
                </p>
              </div>

              <div>
                <label>Maximum Salary</label>
                <p>
                  {selectedJob.salary_hidden
                    ? 'Hidden'
                    : formatSalary(selectedJob.salary_max)}
                </p>
              </div>

              <div>
                <label>Salary Period</label>
                <p>{selectedJob.salary_period || '-'}</p>
              </div>

              <div>
                <label>Application Last Date</label>
                <p>{selectedJob.last_date || '-'}</p>
              </div>

              <div>
                <label>Key Skills</label>
                <p>{selectedJob.key_skills || '-'}</p>
              </div>

              <div>
                <label>Login Required</label>
                <p>{selectedJob.login_required ? 'Yes' : 'No'}</p>
              </div>

              <div>
                <label>Client Name Hidden</label>
                <p>{selectedJob.client_name_hidden ? 'Yes' : 'No'}</p>
              </div>

              {selectedJob.client_name_hidden && (
                <div>
                  <label>Client Display Name</label>
                  <p>{selectedJob.client_shown_as || '-'}</p>
                </div>
              )}

              <div className="job-details-full-width">
                <label>Job Locations</label>
                <p>{getLocationNames(selectedJob)}</p>
              </div>

            </div>

            <div className="job-details-description">

              <label>Job Description</label>

              <p>
                {selectedJob.description || 'No description provided.'}
              </p>

            </div>

            <div className="job-details-actions">

              <button
                className="job-edit-button"
                onClick={() => handleEdit(selectedJob)}
              >
                <i className="bi bi-pencil"></i>
                Edit Job
              </button>

            </div>

          </div>

        </div>

      ) : showForm ? (

        <JobForm
          existingJob={selectedJob}
          onCancel={() => {
            setShowForm(false)
            setSelectedJob(null)
          }}
          onSuccess={handleSuccess}
        />

      ) : (

        <>

          {/* HEADING */}

          <div className="job-list-heading">

            <div>
              <h2>Jobs</h2>
              <p>View and manage all jobs.</p>
            </div>

            <button
              className="job-add-button"
              onClick={handleAdd}
            >
              <i className="bi bi-plus-lg"></i>
              Add New Job
            </button>

          </div>

          {/* SUMMARY CARDS */}

          {!loading && !error && (

            <div className="job-summary-grid">

              <div className="job-summary-card">
                <div className="job-summary-icon total">
                  <i className="bi bi-briefcase"></i>
                </div>

                <div>
                  <p>Total Jobs</p>
                  <h3>{jobs.length}</h3>
                </div>
              </div>

              <div className="job-summary-card">
                <div className="job-summary-icon open">
                  <i className="bi bi-check-circle"></i>
                </div>

                <div>
                  <p>Open Jobs</p>
                  <h3>{openJobs}</h3>
                </div>
              </div>

              <div className="job-summary-card">
                <div className="job-summary-icon draft">
                  <i className="bi bi-file-earmark"></i>
                </div>

                <div>
                  <p>Draft Jobs</p>
                  <h3>{draftJobs}</h3>
                </div>
              </div>

              <div className="job-summary-card">
                <div className="job-summary-icon closed">
                  <i className="bi bi-x-circle"></i>
                </div>

                <div>
                  <p>Closed Jobs</p>
                  <h3>{closedJobs}</h3>
                </div>
              </div>

            </div>

          )}

          {/* LOADING AND ERRORS */}

          {loading && (
            <p className="job-loading">
              <i className="bi bi-arrow-repeat"></i>
              Loading jobs...
            </p>
          )}

          {error && (
            <p className="admin-error">{error}</p>
          )}

          {actionError && (
            <p className="admin-error">{actionError}</p>
          )}

          {/* FILTERS */}

          {!loading && !error && (

            <>

              <div className="job-filter-section">

                <div className="job-search-field">

                  <i className="bi bi-search"></i>

                  <input
                    type="text"
                    placeholder="Search by job title..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />

                </div>

                <div className="job-filter-field">

                  <select
                    value={companyFilter}
                    onChange={e => setCompanyFilter(e.target.value)}
                  >
                    <option value="">All Companies</option>

                    {companies.map(company => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}

                  </select>

                </div>

                <div className="job-filter-field">

                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="DRAFT">Draft</option>
                    <option value="OPEN">Open</option>
                    <option value="CLOSED">Closed</option>
                  </select>

                </div>

                <button
                  type="button"
                  className="job-clear-filter-button"
                  onClick={clearFilters}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  Clear
                </button>

              </div>

              <div className="job-table-heading">

                <div>
                  <h3>All Jobs</h3>
                  <p>
                    Showing {filteredJobs.length} of {jobs.length} jobs
                  </p>
                </div>

              </div>

              {/* JOB TABLE */}

              <div className="job-table-wrapper">

                <table className="job-table">

                  <thead>
                    <tr>
                      <th>Job Title</th>
                      <th>Company</th>
                      <th>Employment Type</th>
                      <th>Openings</th>
                      <th>Last Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredJobs.length > 0 ? (

                      filteredJobs.map(job => (

                        <tr key={job.id}>

                          <td>
                            <div className="job-table-title">
                              <strong>{job.title}</strong>
                              <small>Job ID: #{job.id}</small>
                            </div>
                          </td>

                          <td>{getCompanyName(job.company)}</td>

                          <td>
                            {formatEmploymentType(job.employment_type)}
                          </td>

                          <td>{job.openings}</td>

                          <td>{job.last_date || '-'}</td>

                          <td>
                            <span className={getStatusClass(job.status)}>
                              {job.status}
                            </span>
                          </td>

                          <td>

                            <div className="job-action-buttons">

                              <button
                                type="button"
                                className="job-view-button"
                                onClick={() => handleView(job)}
                                title="View job"
                              >
                                <i className="bi bi-eye"></i>
                                View
                              </button>

                              <button
                                type="button"
                                className="job-edit-button"
                                onClick={() => handleEdit(job)}
                                title="Edit job"
                              >
                                <i className="bi bi-pencil"></i>
                                Edit
                              </button>

                              {job.status === 'DRAFT' && (

                                <button
                                  type="button"
                                  className="job-publish-button"
                                  disabled={actionLoading !== ''}
                                  onClick={() => handleJobAction(job, 'publish')}
                                >
                                  {actionLoading === `${job.id}-publish`
                                    ? 'Publishing...'
                                    : 'Publish'}
                                </button>

                              )}

                              {job.status === 'OPEN' && (

                                <button
                                  type="button"
                                  className="job-close-button"
                                  disabled={actionLoading !== ''}
                                  onClick={() => handleJobAction(job, 'close')}
                                >
                                  {actionLoading === `${job.id}-close`
                                    ? 'Closing...'
                                    : 'Close'}
                                </button>

                              )}

                              {job.status === 'CLOSED' && (

                                <button
                                  type="button"
                                  className="job-reopen-button"
                                  disabled={actionLoading !== ''}
                                  onClick={() => handleJobAction(job, 'reopen')}
                                >
                                  {actionLoading === `${job.id}-reopen`
                                    ? 'Reopening...'
                                    : 'Reopen'}
                                </button>

                              )}

                            </div>

                          </td>

                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td colSpan="7" className="job-empty">
                          <i className="bi bi-inbox"></i>
                          <p>No matching jobs found.</p>
                          <span>Try changing your search or filters.</span>
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </>

          )}

        </>

      )}

    </div>

  )
}

export default JobList
