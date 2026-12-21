
import { useEffect, useState } from 'react'
import api from '../../services/api'
import './ApplicantReview.css'

const initialFilters = {
  company_id: '',
  job_id: '',
  category_id: '',
  location_id: '',
  applied_from: '',
  applied_to: '',
  education_level: '',
  experience_min: '',
  experience_max: '',
  qualification: '',
  skills: '',
  sent_status: ''
}

const educationOptions = [
  { value: 'SCHOOL', label: 'School' },
  { value: 'HIGHER_SECONDARY', label: 'Higher Secondary' },
  { value: 'CERTIFICATE', label: 'Certificate' },
  { value: 'DIPLOMA', label: 'Diploma' },
  { value: 'DEGREE', label: 'Degree' },
  { value: 'POSTGRADUATE', label: 'Postgraduate' }
]

function ApplicantReview() {
  const [applicants, setApplicants] = useState([])
  const [companies, setCompanies] = useState([])
  const [jobs, setJobs] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])

  const [filters, setFilters] = useState(initialFilters)
  const [appliedFilters, setAppliedFilters] = useState(initialFilters)
  const [showFilters, setShowFilters] = useState(false)

  const [search, setSearch] = useState('')

  const [selectedIds, setSelectedIds] = useState([])
  const [selectedApplicant, setSelectedApplicant] = useState(null)

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [exportLoading, setExportLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchOptions()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplicants()
    }, 400)

    return () => clearTimeout(timer)
  }, [appliedFilters, search])

  const fetchOptions = async () => {
    try {
      const [
        companyResponse,
        jobResponse,
        categoryResponse,
        locationResponse
      ] = await Promise.all([
        api.get('/jobs/companies/'),
        api.get('/jobs/jobs/'),
        api.get('/jobs/categories/'),
        api.get('/jobs/locations/')
      ])

      setCompanies(
        Array.isArray(companyResponse.data)
          ? companyResponse.data
          : companyResponse.data.results || []
      )

      setJobs(
        Array.isArray(jobResponse.data)
          ? jobResponse.data
          : jobResponse.data.results || []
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

    } catch (err) {
      setError('Unable to load filter options.')
    }
  }

  const fetchApplicants = async () => {
    setLoading(true)
    setError('')
    setSelectedIds([])

    try {
      const params = {}

      Object.keys(appliedFilters).forEach((key) => {
        if (appliedFilters[key] !== '') {
          params[key] = appliedFilters[key]
        }
      })

      if (search.trim()) {
        params.search = search.trim()
      }

      const response = await api.get(
        '/applicant-review/applicants/',
        { params }
      )

      setApplicants(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )

    } catch (err) {
      setApplicants([])

      setError(
        err.response?.data?.message ||
        'Unable to load applicants.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target

    setFilters((previous) => ({
      ...previous,
      [name]: value,
      ...(name === 'company_id' ? { job_id: '' } : {})
    }))
  }

  const handleApplyFilters = () => {
    setSelectedApplicant(null)
    setSuccess('')
    setAppliedFilters({ ...filters })
    setShowFilters(false)
  }

  const handleClearFilters = () => {
    setFilters({ ...initialFilters })
    setAppliedFilters({ ...initialFilters })
    setSelectedIds([])
    setSelectedApplicant(null)
    setSuccess('')
    setSearch('')
    setShowFilters(false)
  }

  const handleSelectApplicant = (applicationId) => {
    setSelectedIds((previous) => {
      if (previous.includes(applicationId)) {
        return previous.filter((id) => id !== applicationId)
      }

      return [...previous, applicationId]
    })
  }

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(applicants.map((item) => item.id))
    } else {
      setSelectedIds([])
    }
  }

  const allSelected =
    applicants.length > 0 &&
    applicants.every((item) => selectedIds.includes(item.id))

  const handleViewDetails = async (applicationId) => {
    setDetailsLoading(true)
    setSelectedApplicant(null)
    setError('')

    try {
      const response = await api.get(
        `/applicant-review/applicants/${applicationId}/`
      )

      setSelectedApplicant(response.data)

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load applicant details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleViewResume = async (applicationId) => {
    setActionLoading(applicationId)
    setError('')

    try {
      const response = await api.get(
        `/applicant-review/applicants/${applicationId}/resume/`,
        { responseType: 'blob' }
      )

      const contentType =
        response.headers['content-type'] ||
        'application/octet-stream'

      const file = new Blob([response.data], {
        type: contentType
      })

      const url = window.URL.createObjectURL(file)

      const newWindow = window.open(url, '_blank')

      if (!newWindow) {
        const link = document.createElement('a')
        link.href = url
        link.target = '_blank'
        link.rel = 'noopener noreferrer'

        document.body.appendChild(link)
        link.click()
        link.remove()
      }

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 60000)

    } catch (err) {
      setError('Unable to open the applicant resume.')
    } finally {
      setActionLoading(null)
    }
  }

  // Download uploaded FILE answers
  const handleDownloadAnswerFile = async (answer) => {
    if (!answer.file_download_url) {
      setError('File download is not available.')
      return
    }

    setActionLoading(`answer-${answer.id}`)
    setError('')

    try {
      const response = await api.get(
        answer.file_download_url,
        { responseType: 'blob' }
      )

      const blob = new Blob([response.data], {
        type: response.headers['content-type'] ||
          'application/octet-stream'
      })

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download =
        answer.file_original_name ||
        `application-answer-${answer.id}`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 1000)

    } catch (err) {
      setError('Unable to download the submitted file.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleMarkSent = async (applicationId) => {
    const confirmed = window.confirm(
      'Are you sure you want to mark this applicant as sent?'
    )

    if (!confirmed) return

    setActionLoading(applicationId)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/applicant-review/applicants/${applicationId}/mark-sent/`
      )

      setSuccess('Applicant marked as sent successfully.')

      await fetchApplicants()

      if (selectedApplicant?.id === applicationId) {
        setSelectedApplicant(null)
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to mark applicant as sent.'
      )
    } finally {
      setActionLoading(null)
    }
  }

  const downloadZip = (response, fallbackName) => {
    const blob = new Blob([response.data], {
      type: 'application/zip'
    })

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    const disposition = response.headers['content-disposition']
    const match = disposition?.match(/filename="?([^"]+)"?/i)

    link.href = url
    link.download = match?.[1] || fallbackName

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => {
      window.URL.revokeObjectURL(url)
    }, 1000)
  }

  const handleExport = async (selectionMode) => {
    if (
      selectionMode === 'TICKED' &&
      selectedIds.length === 0
    ) {
      setError('Please select at least one applicant.')
      return
    }

    if (
      selectionMode === 'ALL_FILTERED' &&
      applicants.length === 0
    ) {
      setError('No applicants available for export.')
      return
    }

    const confirmed = window.confirm(
      selectionMode === 'TICKED'
        ? `Export ${selectedIds.length} selected applicant(s)?`
        : 'Export all applicants matching the current search and filters?'
    )

    if (!confirmed) return

    setExportLoading(true)
    setError('')
    setSuccess('')

    try {
      const payload = {
        ...appliedFilters,
        selection_mode: selectionMode
      }

      if (appliedFilters.company_id) {
        payload.company_id = Number(appliedFilters.company_id)
      } else {
        delete payload.company_id
      }

      if (appliedFilters.job_id) {
        payload.job_id = Number(appliedFilters.job_id)
      } else {
        delete payload.job_id
      }

      if (selectionMode === 'TICKED') {
        payload.application_ids = selectedIds.map(Number)
      } else {
        delete payload.application_ids
      }

      if (search.trim()) {
        payload.search = search.trim()
      }

      Object.keys(payload).forEach((key) => {
        if (payload[key] === '') {
          delete payload[key]
        }
      })

      const response = await api.post(
        '/exports/export-applicants/',
        payload,
        { responseType: 'blob' }
      )

      downloadZip(response, 'applicants_export.zip')

      const missingFiles = Number(
        response.headers['x-missing-files-count'] || 0
      )

      setSuccess(
        missingFiles > 0
          ? `Export created and downloaded. ${missingFiles} applicant file(s) were unavailable.`
          : 'Export created and downloaded successfully. It has been saved in Export History.'
      )

      setSelectedIds([])

      await fetchApplicants()

    } catch (err) {
      let message = 'Unable to export applicants.'

      if (err.response?.data instanceof Blob) {
        try {
          const responseText = await err.response.data.text()
          const responseData = JSON.parse(responseText)

          message = responseData.message || message
        } catch {
          message = 'Unable to export applicants.'
        }
      } else {
        message =
          err.response?.data?.message || message
      }

      setError(message)

    } finally {
      setExportLoading(false)
    }
  }

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(date).toLocaleDateString()
  }

  const formatAnswerValue = (answer) => {
    const value =
      answer.value_text ??
      answer.value_number ??
      answer.value_date ??
      answer.value_list

    if (value === null || value === undefined || value === '') {
      return '-'
    }

    if (Array.isArray(value)) {
      return value.join(', ')
    }

    if (typeof value === 'object') {
      return JSON.stringify(value)
    }

    return String(value)
  }

  return (
    <div className="applicant-review-page">

      <div className="applicant-review-heading">
        <div>
          <h1>Applications</h1>
          <p>Review applications and export applicant information.</p>
        </div>

        <button
          type="button"
          className="filter-toggle-btn"
          onClick={() => setShowFilters((previous) => !previous)}
        >
          <i className="bi bi-funnel"></i>
          {showFilters ? 'Hide Filters' : 'Filters'}
        </button>
      </div>

      {error && (
        <div className="applicant-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="applicant-message success">
          {success}
        </div>
      )}

      {/* Search Applicants */}

      <div className="applicant-search-section">

        <i className="bi bi-search"></i>

        <input
          type="text"
          placeholder="Search by applicant name, email, phone, company, job, qualification, skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            title="Clear search"
          >
            <i className="bi bi-x-circle"></i>
          </button>
        )}

      </div>

      {/* Filters */}

      {showFilters && (
        <div className="applicant-filter-section">

          <div className="applicant-section-heading">
            <h2>Filter Applicants</h2>
          </div>

          <div className="applicant-filter-grid">

            <div className="applicant-filter-field">
              <label>Company</label>
              <select
                name="company_id"
                value={filters.company_id}
                onChange={handleFilterChange}
              >
                <option value="">All Companies</option>

                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="applicant-filter-field">
              <label>Job</label>
              <select
                name="job_id"
                value={filters.job_id}
                onChange={handleFilterChange}
              >
                <option value="">All Jobs</option>

                {jobs
                  .filter((job) => {
                    const companyId =
                      typeof job.company === 'object'
                        ? job.company?.id
                        : job.company

                    return (
                      !filters.company_id ||
                      String(companyId) === String(filters.company_id)
                    )
                  })
                  .map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                    </option>
                  ))}
              </select>
            </div>

            <div className="applicant-filter-field">
              <label>Category</label>
              <select
                name="category_id"
                value={filters.category_id}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="applicant-filter-field">
              <label>Location</label>
              <select
                name="location_id"
                value={filters.location_id}
                onChange={handleFilterChange}
              >
                <option value="">All Locations</option>

                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                    {location.state ? `, ${location.state}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="applicant-filter-field">
              <label>Applied From</label>
              <input
                type="date"
                name="applied_from"
                value={filters.applied_from}
                onChange={handleFilterChange}
              />
            </div>

            <div className="applicant-filter-field">
              <label>Applied To</label>
              <input
                type="date"
                name="applied_to"
                value={filters.applied_to}
                onChange={handleFilterChange}
              />
            </div>

            <div className="applicant-filter-field">
              <label>Education</label>
              <select
                name="education_level"
                value={filters.education_level}
                onChange={handleFilterChange}
              >
                <option value="">All Education Levels</option>

                {educationOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="applicant-filter-field">
              <label>Minimum Experience (Years)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                name="experience_min"
                value={filters.experience_min}
                onChange={handleFilterChange}
                placeholder="Minimum"
              />
            </div>

            <div className="applicant-filter-field">
              <label>Maximum Experience (Years)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                name="experience_max"
                value={filters.experience_max}
                onChange={handleFilterChange}
                placeholder="Maximum"
              />
            </div>

            <div className="applicant-filter-field">
              <label>Qualification</label>
              <input
                type="text"
                name="qualification"
                value={filters.qualification}
                onChange={handleFilterChange}
                placeholder="Search qualification"
              />
            </div>

            <div className="applicant-filter-field">
              <label>Skills</label>
              <input
                type="text"
                name="skills"
                value={filters.skills}
                onChange={handleFilterChange}
                placeholder="Search skills"
              />
            </div>

            <div className="applicant-filter-field">
              <label>Sent Status</label>
              <select
                name="sent_status"
                value={filters.sent_status}
                onChange={handleFilterChange}
              >
                <option value="">All Applicants</option>
                <option value="SENT">Sent</option>
                <option value="NOT_SENT">Not Sent</option>
              </select>
            </div>

          </div>

          <div className="applicant-filter-actions">

            <button
              type="button"
              className="applicant-apply-button"
              onClick={handleApplyFilters}
            >
              <i className="bi bi-funnel"></i>
              Apply Filters
            </button>

            <button
              type="button"
              className="applicant-clear-button"
              onClick={handleClearFilters}
            >
              <i className="bi bi-x-circle"></i>
              Clear Filters
            </button>

          </div>

        </div>
      )}

      {/* Applicant List */}

      <div className="applicant-table-section">

        <div className="applicant-section-heading">

          <div>
            <h2>Applicants</h2>
            <p>{applicants.length} applicants found</p>
          </div>

          <div className="applicant-export-actions">

            <button
              type="button"
              className="applicant-export-selected"
              disabled={exportLoading || selectedIds.length === 0}
              onClick={() => handleExport('TICKED')}
            >
              <i className="bi bi-download"></i>
              Export Selected ({selectedIds.length})
            </button>

            <button
              type="button"
              className="applicant-export-all"
              disabled={exportLoading || applicants.length === 0}
              onClick={() => handleExport('ALL_FILTERED')}
            >
              <i className="bi bi-file-earmark-zip"></i>
              Export All Filtered
            </button>

          </div>

        </div>

        {exportLoading && (
          <p className="applicant-loading">
            Generating ZIP file. Please wait...
          </p>
        )}

        {loading ? (
          <p className="applicant-loading">
            Loading applicants...
          </p>
        ) : applicants.length === 0 ? (
          <p className="applicant-empty">
            No applicants found for the current search and filters.
          </p>
        ) : (

          <div className="applicant-table-wrapper">

            <table className="applicant-table">

              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      aria-label="Select all displayed applicants"
                    />
                  </th>
                  <th>ID</th>
                  <th>Applicant</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Job</th>
                  <th>Education</th>
                  <th>Experience</th>
                  <th>Applied Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {applicants.map((applicant) => (
                  <tr key={applicant.id}>

                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(applicant.id)}
                        onChange={() => handleSelectApplicant(applicant.id)}
                        aria-label={`Select ${applicant.applicant_name}`}
                      />
                    </td>

                    <td>#{applicant.id}</td>
                    <td>{applicant.applicant_name}</td>
                    <td>{applicant.applicant_email}</td>
                    <td>{applicant.company_name}</td>
                    <td>{applicant.job_title}</td>
                    <td>{applicant.education_level || '-'}</td>
                    <td>{applicant.experience_years ?? '-'}</td>
                    <td>{formatDate(applicant.applied_at)}</td>

                    <td>
                      <div className="applicant-row-actions">

                        <button
                          type="button"
                          title="View details"
                          onClick={() => handleViewDetails(applicant.id)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>

                        <button
                          type="button"
                          title="View resume"
                          disabled={actionLoading === applicant.id}
                          onClick={() => handleViewResume(applicant.id)}
                        >
                          <i className="bi bi-file-earmark-pdf"></i>
                        </button>

                        <button
                          type="button"
                          title="Mark as sent"
                          disabled={actionLoading === applicant.id}
                          onClick={() => handleMarkSent(applicant.id)}
                        >
                          <i className="bi bi-check-circle"></i>
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* Applicant Details */}

      {detailsLoading && (
        <p className="applicant-loading">
          Loading applicant details...
        </p>
      )}

      {selectedApplicant && (
        <div className="applicant-details-section">

          <div className="applicant-section-heading">
            <h2>Applicant Details</h2>

            <button
              type="button"
              className="applicant-close-button"
              onClick={() => setSelectedApplicant(null)}
            >
              <i className="bi bi-x-lg"></i>
              Close
            </button>
          </div>

          <div className="applicant-details-grid">

            {Object.entries(selectedApplicant).map(([key, value]) => {

              if (
                [
                  'resume_original_name',
                  'resume_mime',
                  'resume_size',
                  'answers'
                ].includes(key) ||
                value === null ||
                value === undefined ||
                typeof value === 'object'
              ) {
                return null
              }

              return (
                <div className="applicant-detail-item" key={key}>
                  <span>{key.replaceAll('_', ' ')}</span>
                  <strong>{String(value) || '-'}</strong>
                </div>
              )
            })}

            <div className="applicant-detail-item">
              <span>Resume</span>

              <strong>
                <button
                  type="button"
                  className="view-resume-link"
                  disabled={actionLoading === selectedApplicant.id}
                  onClick={() => handleViewResume(selectedApplicant.id)}
                >
                  <i className="bi bi-file-earmark-pdf"></i>

                  {actionLoading === selectedApplicant.id
                    ? 'Opening...'
                    : 'View Resume'}
                </button>
              </strong>
            </div>

          </div>

          {/* Application Answers */}

          <div className="applicant-answers-section">

            <h3>Application Answers</h3>

            {!selectedApplicant.answers ||
            selectedApplicant.answers.length === 0 ? (

              <p>No additional answers submitted.</p>

            ) : (

              <div className="applicant-answers-list">

                {selectedApplicant.answers.map((answer) => (

                  <div
                    className="applicant-answer-item"
                    key={answer.id}
                  >

                    <span>{answer.field_label}</span>

                    {answer.field_type === 'FILE' ? (

                      answer.file_original_name ? (

                        <button
                          type="button"
                          className="view-resume-link"
                          disabled={
                            actionLoading === `answer-${answer.id}`
                          }
                          onClick={() =>
                            handleDownloadAnswerFile(answer)
                          }
                        >
                          <i className="bi bi-download"></i>

                          {actionLoading === `answer-${answer.id}`
                            ? 'Downloading...'
                            : answer.file_original_name}
                        </button>

                      ) : (

                        <strong>No file uploaded</strong>

                      )

                    ) : (

                      <strong>
                        {formatAnswerValue(answer)}
                      </strong>

                    )}

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>
      )}

    </div>
  )
}

export default ApplicantReview
