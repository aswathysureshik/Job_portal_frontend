
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'

function JobDetails() {
  const { id } = useParams()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isApplicant, setIsApplicant] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [checkingApplication, setCheckingApplication] = useState(false)

  // Fetch job details
  useEffect(() => {
    let isMounted = true

    async function fetchJobDetails() {
      setLoading(true)
      setErrorMessage('')
      setJob(null)

      try {
        const response = await api.get(`/jobs/public/jobs/${id}/`)

        if (isMounted) {
          setJob(response.data)
        }
      } catch (error) {
        console.error('Error fetching job details:', error)

        if (isMounted) {
          setErrorMessage(
            error.response?.status === 404
              ? 'The job you are looking for does not exist or is no longer available.'
              : 'Unable to load job details. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchJobDetails()

    return () => {
      isMounted = false
    }
  }, [id])

  // Check applicant and application status
  useEffect(() => {
    let isMounted = true

    async function checkApplicantAndApplication() {
      const token =
        sessionStorage.getItem('access_token') ||
        localStorage.getItem('access_token')

      const storedUser =
        sessionStorage.getItem('user') ||
        localStorage.getItem('user')

      setIsApplicant(false)
      setHasApplied(false)
      setCheckingApplication(false)

      if (!token || !storedUser) return

      try {
        const user = JSON.parse(storedUser)

        if (user.role !== 'APPLICANT') return

        if (isMounted) {
          setIsApplicant(true)
          setCheckingApplication(true)
        }

        const response = await api.get('/applications/my-applications/')

        const applications = Array.isArray(response.data)
          ? response.data
          : response.data.results ||
            response.data.applications ||
            []

        const alreadyApplied = applications.some((application) => {
          const applicationJobId =
            application.job_id || application.job?.id

          return (
            String(applicationJobId) === String(id) &&
            application.status === 'APPLIED'
          )
        })

        if (isMounted) {
          setHasApplied(alreadyApplied)
        }

      } catch (error) {
        console.error('Error checking application:', error)
      } finally {
        if (isMounted) {
          setCheckingApplication(false)
        }
      }
    }

    checkApplicantAndApplication()

    return () => {
      isMounted = false
    }
  }, [id])

  function formatSalary() {
    if (
      job.salary_hidden ||
      (job.salary_min == null && job.salary_max == null)
    ) {
      return 'Not disclosed'
    }

    const period = job.salary_period
      ? ` / ${job.salary_period}`
      : ''

    if (job.salary_min != null && job.salary_max != null) {
      return `₹${Number(job.salary_min).toLocaleString('en-IN')} - ₹${Number(job.salary_max).toLocaleString('en-IN')}${period}`
    }

    if (job.salary_min != null) {
      return `From ₹${Number(job.salary_min).toLocaleString('en-IN')}${period}`
    }

    return `Up to ₹${Number(job.salary_max).toLocaleString('en-IN')}${period}`
  }

  function getLocations() {
    if (!job.locations || job.locations.length === 0) {
      return 'Location not specified'
    }

    return job.locations
      .map((item) =>
        [item.name, item.state].filter(Boolean).join(', ')
      )
      .join(' / ')
  }

  function getExperience() {
    const min = job.experience_min
    const max = job.experience_max

    if (min == null && max == null) {
      return 'Not specified'
    }

    if (max == null) {
      return `${min} years or above`
    }

    if (min == null) {
      return `Up to ${max} years`
    }

    return `${min} - ${max} years`
  }

  function getCompanyName() {
    if (job.client_name_hidden) {
      return job.client_shown_as || 'Confidential Client'
    }

    return job.company?.name || 'Company name not disclosed'
  }

  if (loading) {
    return (
      <div className="container section">
        <h2 className="section-title">Loading job details...</h2>
      </div>
    )
  }

  if (!job || errorMessage) {
    return (
      <div className="container section">
        <h2 className="section-title">Job Not Found</h2>

        <p className="section-description">
          {errorMessage || 'The job you are looking for does not exist.'}
        </p>

        <div className="details-back">
          <Link to="/jobs" className="primary-btn">
            Browse Jobs
          </Link>
        </div>
      </div>
    )
  }

  const companyName = getCompanyName()

  return (
    <>
      <section className="details-banner">
        <div className="container">
          <Link to="/jobs" className="details-banner__back">
            <i className="bi bi-arrow-left"></i> Back to jobs
          </Link>
          <p>Home / Jobs / Job Details</p>
          <h1>{job.title}</h1>
          <span>{companyName}</span>
        </div>
      </section>

      <section className="container section">
        <div className="job-details-layout">

          <div className="job-details-main">
            <div className="details-card">

              <h2>Job Description</h2>
              <p>
                {job.description || 'No description provided.'}
              </p>

              {job.key_skills && (
                <>
                  <h2>Required Skills</h2>

                  {Array.isArray(job.key_skills) ? (
                    <ul>
                      {job.key_skills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{job.key_skills}</p>
                  )}
                </>
              )}

              <h2>Education Requirements</h2>
              <p>{job.min_education || 'Not specified'}</p>

              <h2>Job Locations</h2>
              <p>{getLocations()}</p>

              {job.openings != null && (
                <>
                  <h2>Number of Openings</h2>
                  <p>{job.openings}</p>
                </>
              )}

              {job.last_date && (
                <>
                  <h2>Application Deadline</h2>
                  <p>{job.last_date}</p>
                </>
              )}

            </div>
          </div>

          <aside className="job-details-sidebar">
            <div className="details-card">

              <h2>Job Overview</h2>

              <div className="overview-item">
                <span>Job Category</span>
                <strong>
                  {job.category_name || 'Not specified'}
                </strong>
              </div>

              <div className="overview-item">
                <span>Job Location</span>
                <strong>{getLocations()}</strong>
              </div>

              <div className="overview-item">
                <span>Job Type</span>
                <strong>
                  {job.employment_type || 'Not specified'}
                </strong>
              </div>

              <div className="overview-item">
                <span>Work Mode</span>
                <strong>
                  {job.work_mode || 'Not specified'}
                </strong>
              </div>

              <div className="overview-item">
                <span>Experience</span>
                <strong>{getExperience()}</strong>
              </div>

              <div className="overview-item">
                <span>Salary</span>
                <strong>{formatSalary()}</strong>
              </div>

              {isApplicant ? (
                hasApplied ? (
                  <button
                    type="button"
                    className="primary-btn apply-btn applied-btn"
                    disabled
                  >
                    <i className="bi bi-check-circle"></i> Applied
                  </button>
                ) : (
                  <Link
                    to={`/jobs/${id}/apply`}
                    className="primary-btn apply-btn"
                    style={{
                      pointerEvents: checkingApplication ? 'none' : 'auto',
                      opacity: checkingApplication ? 0.6 : 1
                    }}
                  >
                    {checkingApplication ? 'Checking...' : 'Apply Now'}
                  </Link>
                )
              ) : (
                <Link
                  to="/login"
                  className="primary-btn apply-btn"
                >
                  Login to Apply
                </Link>
              )}

            </div>
          </aside>

        </div>
      </section>
    </>
  )
}

export default JobDetails
