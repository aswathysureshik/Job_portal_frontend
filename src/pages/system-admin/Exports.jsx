
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../services/api'
import './Exports.css'

function Exports() {
  const outletContext = useOutletContext()
  const permissions = outletContext?.permissions || []

  const hasPermission = (permissionCode) => {
    return permissions.some((permission) => {
      if (typeof permission === 'string') {
        return permission === permissionCode
      }

      const code =
        permission.code ||
        permission.permission_code ||
        permission.permission?.code

      const allowed =
        permission.is_allowed ??
        permission.allowed ??
        permission.has_permission

      return code === permissionCode &&
        (allowed === undefined || allowed === true)
    })
  }

  const canViewApplicants = hasPermission('VIEW_APPLICANTS')
  const canMarkSent = hasPermission('MARK_SENT')

  const [exports, setExports] = useState([])
  const [companies, setCompanies] = useState([])
  const [jobs, setJobs] = useState([])

  const [companyFilter, setCompanyFilter] = useState('')
  const [jobFilter, setJobFilter] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const [selectedExport, setSelectedExport] = useState(null)
  const [exportApplications, setExportApplications] = useState([])

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (canViewApplicants) {
      fetchOptions()
    }
  }, [canViewApplicants])

  useEffect(() => {
    if (canViewApplicants) {
      fetchExports()
    } else {
      setLoading(false)
    }
  }, [companyFilter, jobFilter, canViewApplicants])

  async function fetchOptions() {
    try {
      const [companyResponse, jobResponse] = await Promise.all([
        api.get('/jobs/companies/'),
        api.get('/jobs/jobs/')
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
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load company and job filter options.'
      )
    }
  }

  async function fetchExports() {
    setLoading(true)
    setError('')

    try {
      const params = {}

      if (companyFilter) {
        params.company_id = companyFilter
      }

      if (jobFilter) {
        params.job_id = jobFilter
      }

      const response = await api.get('/exports/history/', { params })

      setExports(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )
    } catch (err) {
      setExports([])

      if (err.response?.status === 403) {
        setError('You do not have permission to view export history.')
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to load export history.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  function getCompanyName(companyId) {
    if (companyId && typeof companyId === 'object') {
      return companyId.name || '-'
    }

    const company = companies.find(
      (item) => String(item.id) === String(companyId)
    )

    return company ? company.name : `Company #${companyId}`
  }

  function getJobTitle(jobId) {
    if (!jobId) return 'All Jobs'

    if (typeof jobId === 'object') {
      return jobId.title || '-'
    }

    const job = jobs.find(
      (item) => String(item.id) === String(jobId)
    )

    return job ? job.title : `Job #${jobId}`
  }

  function getJobCompanyId(job) {
    if (!job.company) return ''

    return typeof job.company === 'object'
      ? job.company.id
      : job.company
  }

  function formatDate(date) {
    if (!date) return '-'

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  function formatFileSize(bytes) {
    if (!bytes) return '0 KB'

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  async function handleViewDetails(exportId) {
    setDetailsLoading(true)
    setError('')
    setSelectedExport(null)
    setExportApplications([])

    try {
      const response = await api.get(`/exports/detail/${exportId}/`)

      setSelectedExport(response.data.export)
      setExportApplications(response.data.applications || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load export details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  async function handleDownload(exportId, fileName) {
    setActionLoading(exportId)
    setError('')
    setSuccess('')

    try {
      const response = await api.get(
        `/exports/download/${exportId}/`,
        { responseType: 'blob' }
      )

      const blob = new Blob([response.data], {
        type: 'application/zip'
      })

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = fileName || `export_${exportId}.zip`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 1000)

      setSuccess('Export downloaded successfully.')
    } catch (err) {
      setError(
        'Unable to download this export. The file may no longer be available.'
      )
    } finally {
      setActionLoading(null)
    }
  }

  async function handleMarkSent(exportId) {
    if (!canMarkSent) return

    const confirmed = window.confirm(
      'Are you sure you want to mark this export as sent?'
    )

    if (!confirmed) return

    setActionLoading(exportId)
    setError('')
    setSuccess('')

    try {
      await api.patch(`/exports/mark-sent/${exportId}/`)

      setSuccess('Export marked as sent successfully.')

      await fetchExports()

      if (selectedExport?.id === exportId) {
        await handleViewDetails(exportId)
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update export status.'
      )
    } finally {
      setActionLoading(null)
    }
  }

  function clearFilters() {
    setCompanyFilter('')
    setJobFilter('')
    setShowFilters(false)
  }

  const totalExports = exports.length

  const totalApplicants = exports.reduce(
    (total, item) => total + Number(item.application_count || 0),
    0
  )

  const sentExports = exports.filter(
    (item) => item.sent_at
  ).length

  const pendingExports = totalExports - sentExports

  if (!canViewApplicants) {
    return (
      <div className="exports-page">
        <div className="exports-message error">
          <i className="bi bi-exclamation-circle"></i>
          You do not have permission to view export history.
        </div>
      </div>
    )
  }

  return (
    <div className="exports-page">

      <div className="exports-heading">
        <div>
          <h1>Exports</h1>
          <p>View, download and track exported applicant information.</p>
        </div>

        <button
          type="button"
          className="exports-filter-toggle"
          onClick={() => setShowFilters((previous) => !previous)}
        >
          <i className="bi bi-funnel"></i>
          {showFilters ? 'Hide Filters' : 'Filters'}
        </button>
      </div>

      {error && (
        <div className="exports-message error">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="exports-message success">
          <i className="bi bi-check-circle"></i>
          {success}
        </div>
      )}

      <div className="exports-summary-grid">

        <div className="exports-summary-card">
          <div className="exports-summary-icon total">
            <i className="bi bi-file-earmark-zip"></i>
          </div>
          <div>
            <h3>{totalExports}</h3>
            <p>Total Exports</p>
          </div>
        </div>

        <div className="exports-summary-card">
          <div className="exports-summary-icon applicants">
            <i className="bi bi-people"></i>
          </div>
          <div>
            <h3>{totalApplicants}</h3>
            <p>Applicants Exported</p>
          </div>
        </div>

        <div className="exports-summary-card">
          <div className="exports-summary-icon sent">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <h3>{sentExports}</h3>
            <p>Sent Exports</p>
          </div>
        </div>

        <div className="exports-summary-card">
          <div className="exports-summary-icon pending">
            <i className="bi bi-clock-history"></i>
          </div>
          <div>
            <h3>{pendingExports}</h3>
            <p>Pending Exports</p>
          </div>
        </div>

      </div>

      {showFilters && (
        <div className="exports-filter-section">

          <div className="exports-filter-heading">
            <h3>
              <i className="bi bi-funnel"></i>
              Filter Export History
            </h3>
          </div>

          <div className="exports-filter-fields">

            <div className="exports-filter-field">
              <label htmlFor="companyFilter">Company</label>

              <select
                id="companyFilter"
                value={companyFilter}
                onChange={(event) => {
                  setCompanyFilter(event.target.value)
                  setJobFilter('')
                }}
              >
                <option value="">All Companies</option>

                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="exports-filter-field">
              <label htmlFor="jobFilter">Job</label>

              <select
                id="jobFilter"
                value={jobFilter}
                onChange={(event) => setJobFilter(event.target.value)}
              >
                <option value="">All Jobs</option>

                {jobs
                  .filter(
                    (job) =>
                      !companyFilter ||
                      String(getJobCompanyId(job)) === String(companyFilter)
                  )
                  .map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                    </option>
                  ))}
              </select>
            </div>

          </div>

          <div className="exports-filter-actions">
            <button
              type="button"
              className="exports-clear-button"
              onClick={clearFilters}
            >
              <i className="bi bi-x-circle"></i>
              Clear Filters
            </button>
          </div>

        </div>
      )}

      <div className="exports-table-section">

        <div className="exports-table-heading">
          <div>
            <h3>Export History</h3>
            <p>Previously generated applicant data files.</p>
          </div>

          <button
            type="button"
            className="exports-refresh-button"
            onClick={fetchExports}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="exports-loading">
            <i className="bi bi-arrow-repeat"></i>
            <p>Loading export history...</p>
          </div>
        ) : exports.length === 0 ? (
          <div className="exports-empty">
            <i className="bi bi-folder2-open"></i>
            <h3>No Export Records Found</h3>
            <p>
              Exported applicant data records will appear here.
            </p>
          </div>
        ) : (
          <div className="exports-table-wrapper">

            <table className="exports-table">

              <thead>
                <tr>
                  <th>Export ID</th>
                  <th>Company</th>
                  <th>Job</th>
                  <th>Applicants</th>
                  <th>File Size</th>
                  <th>Exported By</th>
                  <th>Exported Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {exports.map((item) => (
                  <tr key={item.id}>

                    <td>
                      <span className="exports-id">
                        #{item.id}
                      </span>
                    </td>

                    <td>
                      {item.company_name || getCompanyName(item.company)}
                    </td>

                    <td>
                      {item.job_title || getJobTitle(item.job)}
                    </td>

                    <td>{item.application_count ?? 0}</td>
                    <td>{formatFileSize(item.file_size)}</td>

                    <td>{item.exported_by_username || '-'}</td>

                    <td>{formatDate(item.exported_at)}</td>

                    <td>
                      {item.sent_at ? (
                        <span className="exports-status sent">
                          <i className="bi bi-check-circle"></i>
                          Sent
                        </span>
                      ) : (
                        <span className="exports-status pending">
                          <i className="bi bi-clock"></i>
                          Pending
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="exports-action-buttons">

                        <button
                          type="button"
                          className="exports-view-button"
                          title="View Details"
                          disabled={actionLoading === item.id}
                          onClick={() => handleViewDetails(item.id)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>

                        <button
                          type="button"
                          className="exports-download-button"
                          title="Download Export"
                          disabled={actionLoading === item.id}
                          onClick={() =>
                            handleDownload(item.id, item.file_name)
                          }
                        >
                          <i className="bi bi-download"></i>
                        </button>

                        {canMarkSent && !item.sent_at && (
                          <button
                            type="button"
                            className="exports-sent-button"
                            title="Mark as Sent"
                            disabled={actionLoading === item.id}
                            onClick={() => handleMarkSent(item.id)}
                          >
                            <i className="bi bi-send"></i>
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {selectedExport && (
        <div className="exports-details-section">

          <div className="exports-details-heading">
            <div>
              <h3>Export Details</h3>
              <p>Export record #{selectedExport.id}</p>
            </div>

            <button
              type="button"
              className="exports-close-button"
              onClick={() => {
                setSelectedExport(null)
                setExportApplications([])
              }}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <div className="exports-details-grid">

            <div>
              <span>Company</span>
              <strong>
                {selectedExport.company_name ||
                  getCompanyName(selectedExport.company)}
              </strong>
            </div>

            <div>
              <span>Job</span>
              <strong>
                {selectedExport.job_title ||
                  getJobTitle(selectedExport.job)}
              </strong>
            </div>

            <div>
              <span>Applicant Count</span>
              <strong>{selectedExport.application_count ?? 0}</strong>
            </div>

            <div>
              <span>File Name</span>
              <strong>{selectedExport.file_name || '-'}</strong>
            </div>

            <div>
              <span>File Size</span>
              <strong>{formatFileSize(selectedExport.file_size)}</strong>
            </div>

            <div>
              <span>Exported By</span>
              <strong>
                {selectedExport.exported_by_username || '-'}
              </strong>
            </div>

            <div>
              <span>Exported Date</span>
              <strong>{formatDate(selectedExport.exported_at)}</strong>
            </div>

            <div>
              <span>Sent Date</span>
              <strong>{formatDate(selectedExport.sent_at)}</strong>
            </div>

            <div>
              <span>Sent By</span>
              <strong>
                {selectedExport.sent_by_username || '-'}
              </strong>
            </div>

          </div>

          <div className="exports-applicants-section">

            <h4>
              Applicants Included ({exportApplications.length})
            </h4>

            {exportApplications.length === 0 ? (
              <p className="exports-no-applicants">
                No applicant records found.
              </p>
            ) : (
              <div className="exports-applicants-table-wrapper">

                <table className="exports-table">
                  <thead>
                    <tr>
                      <th>Applicant Name</th>
                      <th>Email</th>
                      <th>Job Title</th>
                    </tr>
                  </thead>

                  <tbody>
                    {exportApplications.map((application) => (
                      <tr key={application.id}>
                        <td>{application.applicant_name}</td>
                        <td>{application.applicant_email}</td>
                        <td>{application.job_title}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
            )}

          </div>

        </div>
      )}

      {detailsLoading && (
        <div className="exports-details-loading">
          <i className="bi bi-arrow-repeat"></i>
          Loading export details...
        </div>
      )}

    </div>
  )
}

export default Exports
