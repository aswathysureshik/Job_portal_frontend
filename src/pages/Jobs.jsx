
import { useEffect, useState } from 'react'
import { JobCardSkeleton } from '../components/Skeletons'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [appliedSearch, setAppliedSearch] = useState(searchParams.get('search') || '')
  const [location, setLocation] = useState(searchParams.get('location') || '')
  const [industry, setIndustry] = useState(searchParams.get('industry') || '')

  const [jobs, setJobs] = useState([])
  const [industries, setIndustries] = useState([])
  const [locations, setLocations] = useState([])

  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [currentPage, setCurrentPage] = useState(
    Number(searchParams.get('page')) || 1
  )
  const [totalJobs, setTotalJobs] = useState(0)
  const [nextPage, setNextPage] = useState(null)
  const [previousPage, setPreviousPage] = useState(null)

  // Fetch filters
  useEffect(() => {
    async function fetchFilters() {
      try {
        const [industryResponse, locationResponse] = await Promise.all([
          api.get('/jobs/public/industries/'),
          api.get('/jobs/public/locations/')
        ])

        setIndustries(
          Array.isArray(industryResponse.data)
            ? industryResponse.data
            : industryResponse.data.results || []
        )

        setLocations(
          Array.isArray(locationResponse.data)
            ? locationResponse.data
            : locationResponse.data.results || []
        )
      } catch (error) {
        console.error('Error loading filters:', error)
      }
    }

    fetchFilters()
  }, [])

  // Fetch jobs
  useEffect(() => {
    let isMounted = true

    async function fetchJobs() {
      setLoading(true)
      setErrorMessage('')

      try {
        const params = {
          page: currentPage
        }

        if (appliedSearch.trim()) {
          params.search = appliedSearch.trim()
        }

        if (industry) {
          params.industry = industry
        }

        if (location) {
          params.location = location
        }

        const response = await api.get('/jobs/public/jobs/', { params })

        if (!isMounted) return

        const data = response.data

        if (Array.isArray(data)) {
          setJobs(data)
          setTotalJobs(data.length)
          setNextPage(null)
          setPreviousPage(null)
        } else {
          setJobs(data.results || [])
          setTotalJobs(data.count || 0)
          setNextPage(data.next || null)
          setPreviousPage(data.previous || null)
        }
      } catch (error) {
        if (!isMounted) return

        console.error('Error fetching jobs:', error)

        setErrorMessage(
          'Unable to load jobs. Please check whether the backend server is running.'
        )
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchJobs()

    return () => {
      isMounted = false
    }
  }, [appliedSearch, industry, location, currentPage])

  // Synchronize filters with URL
  useEffect(() => {
    const params = {}

    if (appliedSearch.trim()) params.search = appliedSearch.trim()
    if (location) params.location = location
    if (industry) params.industry = industry
    if (currentPage > 1) params.page = currentPage.toString()

    setSearchParams(params, { replace: true })
  }, [appliedSearch, location, industry, currentPage, setSearchParams])

  function handleSearch(event) {
    event.preventDefault()
    setCurrentPage(1)
    setAppliedSearch(search)
  }

  function handleIndustryChange(event) {
    setIndustry(event.target.value)
    setCurrentPage(1)
  }

  function handleLocationChange(event) {
    setLocation(event.target.value)
    setCurrentPage(1)
  }

  function clearFilters() {
    setSearch('')
    setAppliedSearch('')
    setLocation('')
    setIndustry('')
    setCurrentPage(1)
  }

  function formatSalary(job) {
    if (
      job.salary_hidden ||
      (job.salary_min == null && job.salary_max == null)
    ) {
      return 'Salary not disclosed'
    }

    const period = job.salary_period
      ? ` / ${job.salary_period.toLowerCase()}`
      : ''

    if (job.salary_min != null && job.salary_max != null) {
      return `₹${Number(job.salary_min).toLocaleString('en-IN')} - ₹${Number(job.salary_max).toLocaleString('en-IN')}${period}`
    }

    if (job.salary_min != null) {
      return `From ₹${Number(job.salary_min).toLocaleString('en-IN')}${period}`
    }

    return `Up to ₹${Number(job.salary_max).toLocaleString('en-IN')}${period}`
  }

  function getJobLocations(job) {
    if (!job.locations || job.locations.length === 0) {
      return 'Location not specified'
    }

    return job.locations
      .map((item) => [item.name, item.state].filter(Boolean).join(', '))
      .join(' / ')
  }

  function getCompanyName(job) {
    if (job.client_name_hidden) {
      return job.client_shown_as || 'Confidential Client'
    }

    return job.company?.name || 'Company name not disclosed'
  }

  function getSkills(job) {
    if (!job.key_skills) return ''

    if (Array.isArray(job.key_skills)) {
      return job.key_skills.join(', ')
    }

    return job.key_skills
  }

  function formatEmploymentType(value) {
    return value ? value.replaceAll('_', ' ') : 'Not specified'
  }

  function formatWorkMode(value) {
    return value ? value.replaceAll('_', ' ') : 'Not specified'
  }

  function formatExperience(job) {
    const min = job.experience_min
    const max = job.experience_max

    if (min == null && max == null) return 'Not specified'

    if (min != null && max != null) {
      return `${Number(min)} - ${Number(max)} years`
    }

    if (min != null) return `${Number(min)}+ years`

    return `Up to ${Number(max)} years`
  }

  return (
    <>
      {/* Banner */}
      <section className="jobs-banner">
        <div className="container">
          <h1>Find Your Dream Job</h1>
          <p>
            Explore opportunities and take the next step in your career.
          </p>
        </div>
      </section>

      {/* Search and filters */}
      <section className="jobs-page section">
        <div className="container">

          <form className="jobs-search-box" onSubmit={handleSearch}>

            <div className="jobs-search-field">
              <label>Job Title or Keyword</label>

              <div className="jobs-input">
                <i className="bi bi-search"></i>

                <input
                  type="text"
                  placeholder="Search jobs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="jobs-search-field">
              <label>Location</label>

              <select
                value={location}
                onChange={handleLocationChange}
              >
                <option value="">All Locations</option>

                {locations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {[item.name, item.state].filter(Boolean).join(', ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="jobs-search-field">
              <label>Industry</label>

              <select
                value={industry}
                onChange={handleIndustryChange}
              >
                <option value="">All Industries</option>

                {industries.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="jobs-search-actions">
              <button type="submit" className="primary-btn">
                <i className="bi bi-search"></i> Search Jobs
              </button>

              {(search || location || industry || appliedSearch) && (
                <button
                  type="button"
                  className="jobs-clear-btn"
                  onClick={clearFilters}
                >
                  <i className="bi bi-x-circle"></i> Clear
                </button>
              )}
            </div>

          </form>

          {/* Results heading */}
          <div className="jobs-results-heading">
            <h2>Available Jobs</h2>
            <p className="jobs-count">
              <strong>{totalJobs}</strong> {totalJobs === 1 ? 'opportunity' : 'opportunities'} found
            </p>
          </div>

          {/* Job list */}
          <div className="jobs-list">

            {loading ? (
              <JobCardSkeleton count={4} />
            ) : errorMessage ? (
              <div className="no-jobs">
                <i className="bi bi-exclamation-circle"></i>
                <h3>Something went wrong</h3>
                <p>{errorMessage}</p>
              </div>
            ) : jobs.length > 0 ? (
              jobs.map((job) => (
                <div className="jobs-list-card" key={job.id}>

                  <div className="jobs-list-icon">
                    <i className="bi bi-building"></i>
                  </div>

                  <div className="jobs-list-content">

                    <h3>{job.title}</h3>

                    <p className="jobs-list-company">
                      {getCompanyName(job)}
                    </p>

                    <div className="jobs-list-meta">

                      <span>
                        <i className="bi bi-geo-alt"></i>
                        {' '}{getJobLocations(job)}
                      </span>

                      <span>
                        <i className="bi bi-briefcase"></i>
                        {' '}{formatEmploymentType(job.employment_type)}
                      </span>

                      <span>
                        <i className="bi bi-grid"></i>
                        {' '}{job.category_name || 'Category not specified'}
                      </span>

                      <span>
                        <i className="bi bi-laptop"></i>
                        {' '}{formatWorkMode(job.work_mode)}
                      </span>

                    </div>

                    <div className="jobs-list-details">
                      <div>
                        <span>Experience</span>
                        <strong>{formatExperience(job)}</strong>
                      </div>

                      <div>
                        <span>Salary</span>
                        <strong>{formatSalary(job)}</strong>
                      </div>

                      {job.last_date && (
                        <div>
                          <span>Last date</span>
                          <strong>{job.last_date}</strong>
                        </div>
                      )}

                      {getSkills(job) && (
                        <div className="jobs-list-details__wide">
                          <span>Skills</span>
                          <strong>{getSkills(job)}</strong>
                        </div>
                      )}
                    </div>

                  </div>

                  <div className="jobs-list-action">
                    <Link
                      to={`/jobs/${job.id}`}
                      className="primary-btn"
                    >
                      View Details
                    </Link>
                  </div>

                </div>
              ))
            ) : (
              <div className="no-jobs">
                <i className="bi bi-search"></i>
                <h3>No jobs found</h3>
                <p>Try changing your search or filter criteria.</p>
              </div>
            )}

          </div>

          {/* Pagination */}
          {!loading && !errorMessage && (nextPage || previousPage) && (
            <div className="jobs-pagination">

              <button
                type="button"
                disabled={!previousPage}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>

              <span>Page {currentPage}</span>

              <button
                type="button"
                disabled={!nextPage}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                Next
              </button>

            </div>
          )}

        </div>
      </section>
    </>
  )
}

export default Jobs
