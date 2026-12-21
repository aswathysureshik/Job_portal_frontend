
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  // Fetch applications
  useEffect(() => {
    let isMounted = true

    async function fetchApplications() {
      setLoading(true)
      setErrorMessage('')

      try {
        const response = await api.get(
          '/applications/my-applications/'
        )

        if (!isMounted) return

        const data = response.data

        const applicationList = Array.isArray(data)
          ? data
          : data.applications || data.results || []

        setApplications(applicationList)

      } catch (error) {
        console.error('My applications error:', error)

        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message ||
            error.response?.data?.detail ||
            'Unable to load your applications. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchApplications()

    return () => {
      isMounted = false
    }
  }, [retryCount])

  // Format date
  function formatDate(dateString) {
    if (!dateString) return 'Not available'

    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
      return 'Not available'
    }

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Get status class
  function getStatusClass(status) {
    if (status === 'APPLIED') {
      return 'application-status applied'
    }

    if (status === 'REMOVED') {
      return 'application-status removed'
    }

    return 'application-status'
  }

  // Format status label
  function getStatusLabel(status) {
    if (status === 'APPLIED') return 'Applied'
    if (status === 'REMOVED') return 'Removed'

    return status || 'Unknown'
  }

  // Get job title
  function getJobTitle(application) {
    return (
      application.job_title ||
      application.job?.title ||
      'Job title not available'
    )
  }

  // Get company name
  function getCompanyName(application) {
    if (
      application.client_name_hidden ||
      application.job?.client_name_hidden
    ) {
      return (
        application.client_shown_as ||
        application.job?.client_shown_as ||
        'Confidential Client'
      )
    }

    return (
      application.company_name ||
      application.company?.name ||
      application.job?.company?.name ||
      'Company name not available'
    )
  }

  // Retry loading
  function handleRetry() {
    setRetryCount((previous) => previous + 1)
  }

  const activeApplications = applications.filter(
    (item) => item.status === 'APPLIED'
  ).length

  if (loading) {
    return (
      <section className="container section">
        <h2>Loading your applications...</h2>
      </section>
    )
  }

  return (
    <section className="container section">
      <div className="my-applications-page">

        {/* Header */}
        <div className="my-applications-header">
          <div>
            <h1>My Applications</h1>
            <p>Track the jobs you have applied for.</p>
          </div>

          <Link to="/jobs" className="primary-btn">
            Browse Jobs
          </Link>
        </div>

        {/* Error */}
        {errorMessage && (
          <div>
            <div className="application-error">
              {errorMessage}
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={handleRetry}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!errorMessage && applications.length === 0 && (
          <div className="no-applications">
            <i className="bi bi-file-earmark-text"></i>

            <h2>No Applications Yet</h2>

            <p>
              You haven't applied for any jobs yet.
              Explore available opportunities and apply for a job.
            </p>

            <Link to="/jobs" className="primary-btn">
              Explore Jobs
            </Link>
          </div>
        )}

        {/* Applications */}
        {!errorMessage && applications.length > 0 && (
          <>
            {/* Summary */}
            <div className="applications-summary">

              <div>
                <span>Total Applications</span>
                <h2>{applications.length}</h2>
              </div>

              <div>
                <span>Active Applications</span>
                <h2>{activeApplications}</h2>
              </div>

            </div>

            {/* Application List */}
            <div className="my-applications-list">

              {applications.map((application) => {
                const jobId =
                  application.job_id ||
                  application.job?.id

                return (
                  <div
                    className="my-application-card"
                    key={application.id}
                  >

                    <div className="my-application-info">

                      <h3>{getJobTitle(application)}</h3>

                      <p className="application-company">
                        <i className="bi bi-building"></i>
                        {getCompanyName(application)}
                      </p>

                      <p className="application-date">
                        <i className="bi bi-calendar3"></i>
                        Applied on: {formatDate(application.applied_at)}
                      </p>

                    </div>

                    <div className="my-application-right">

                      <span
                        className={getStatusClass(application.status)}
                      >
                        {getStatusLabel(application.status)}
                      </span>

      

                      {jobId && (
                        <Link
                          to={`/jobs/${jobId}`}
                          className="back-jobs-link"
                        >
                          View Job
                        </Link>
                      )}

                    </div>

                  </div>
                )
              })}

            </div>
          </>
        )}

      </div>
    </section>
  )
}

export default MyApplications
