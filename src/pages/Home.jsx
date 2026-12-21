import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import useReveal from '../hooks/useReveal'
import { JobCardSkeleton } from '../components/Skeletons'

const ICONS = [
  'bi-code-slash', 'bi-briefcase', 'bi-graph-up-arrow', 'bi-headset', 'bi-building',
  'bi-calculator', 'bi-palette', 'bi-gear', 'bi-heart-pulse', 'bi-mortarboard',
]

const asList = (data) => (Array.isArray(data) ? data : data.results || [])

function Home() {
  const navigate = useNavigate()

  const [jobs, setJobs] = useState([])
  const [industries, setIndustries] = useState([])
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [loadingIndustries, setLoadingIndustries] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')

  useEffect(() => {
    async function fetchJobs() {
      try {
        const response = await api.get('/jobs/public/jobs/')
        setJobs(asList(response.data).slice(0, 6))
      } catch (error) {
        console.error('Unable to load featured jobs:', error)
      } finally {
        setLoadingJobs(false)
      }
    }

    async function fetchIndustries() {
      try {
        const response = await api.get('/jobs/public/industries/')
        setIndustries(asList(response.data))
      } catch (error) {
        console.error('Unable to load industries:', error)
      } finally {
        setLoadingIndustries(false)
      }
    }

    fetchJobs()
    fetchIndustries()
  }, [])

  useReveal([loadingJobs, loadingIndustries])

  function handleSearch(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (keyword.trim()) params.append('search', keyword.trim())
    if (location.trim()) params.append('location', location.trim())
    navigate(`/jobs?${params.toString()}`)
  }

  const locationText = (job) =>
    Array.isArray(job.locations) && job.locations.length > 0
      ? job.locations.map((l) => (typeof l === 'object' ? l.name : l)).join(', ')
      : 'Location not specified'

  return (
    <>
      {/* HERO */}
      <section className="hm-hero">
        <div className="hm-wrap hm-hero__grid">
          <div className="hm-hero__text">
            <span className="hm-pill">
              <i className="bi bi-stars"></i> Your career, our priority
            </span>
            <h1>
              Find work you’re <em>proud of</em>, at SMEC TalentConnect.
            </h1>
            <p>
              Browse open roles, apply in minutes and track every application
              in one place.
            </p>

            <form className="hm-search" onSubmit={handleSearch}>
              <label className="hm-search__field">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="Job title or keyword"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </label>
              <label className="hm-search__field">
                <i className="bi bi-geo-alt"></i>
                <input
                  type="text"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </label>
              <button type="submit" className="hm-btn hm-btn--solid">
                Search jobs
              </button>
            </form>

            {industries.length > 0 && (
              <div className="hm-tags">
                <span>Popular:</span>
                {industries.slice(0, 4).map((item) => (
                  <Link key={item.id} to={`/jobs?industry=${item.id}`}>
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="hm-hero__art" aria-hidden="true">
            <div className="hm-art-card hm-art-card--a">
              <span className="hm-art-icon"><i className="bi bi-building"></i></span>
              <div><b></b><i></i></div>
              <span className="hm-art-badge">Full time</span>
            </div>
            <div className="hm-art-card hm-art-card--b">
              <span className="hm-art-icon"><i className="bi bi-code-slash"></i></span>
              <div><b></b><i></i></div>
              <span className="hm-art-badge">Remote</span>
            </div>
            <div className="hm-art-card hm-art-card--c">
              <span className="hm-art-icon"><i className="bi bi-check2-circle"></i></span>
              <div><b></b><i></i></div>
              <span className="hm-art-badge hm-art-badge--ok">Applied</span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head reveal">
            <span className="hm-eyebrow">Categories</span>
            <h2>Browse by industry</h2>
            <p>Pick a field and see the roles open right now.</p>
          </div>

          {loadingIndustries ? (
            <div className="hm-grid hm-grid--4"><JobCardSkeleton count={4} /></div>
          ) : industries.length === 0 ? (
            <p className="hm-empty">No industries are currently available.</p>
          ) : (
            <div className="hm-grid hm-grid--4">
              {industries.map((industry, index) => (
                <Link
                  to={`/jobs?industry=${industry.id}`}
                  className="hm-cat reveal"
                  key={industry.id}
                >
                  <span className="hm-cat__icon">
                    <i className={`bi ${ICONS[index % ICONS.length]}`}></i>
                  </span>
                  <h3>{industry.name}</h3>
                  <span className="hm-cat__go">
                    View jobs <i className="bi bi-arrow-right"></i>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED JOBS */}
      <section className="hm-section hm-section--tint">
        <div className="hm-wrap">
          <div className="hm-head hm-head--row reveal">
            <div>
              <span className="hm-eyebrow">Latest openings</span>
              <h2>Featured opportunities</h2>
            </div>
            <Link to="/jobs" className="hm-btn hm-btn--outline">
              View all jobs <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {loadingJobs ? (
            <div className="hm-grid hm-grid--3"><JobCardSkeleton count={3} /></div>
          ) : jobs.length === 0 ? (
            <p className="hm-empty">No job opportunities are currently available.</p>
          ) : (
            <div className="hm-grid hm-grid--3">
              {jobs.map((job) => (
                <article className="hm-job reveal" key={job.id}>
                  <div className="hm-job__top">
                    <span className="hm-job__logo"><i className="bi bi-building"></i></span>
                    <span className="hm-badge">
                      {job.employment_type?.replace('_', ' ')}
                    </span>
                  </div>
                  <h3>{job.title}</h3>
                  <p className="hm-job__company">
                    {typeof job.company === 'object'
                      ? job.company?.name
                      : job.company_name || 'Company'}
                  </p>
                  <p className="hm-job__loc">
                    <i className="bi bi-geo-alt"></i> {locationText(job)}
                  </p>
                  <Link to={`/jobs/${job.id}`} className="hm-job__link">
                    View details <i className="bi bi-arrow-right"></i>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="hm-section">
        <div className="hm-wrap">
          <div className="hm-head reveal">
            <span className="hm-eyebrow">How it works</span>
            <h2>Getting started is simple</h2>
          </div>

          <div className="hm-grid hm-grid--3">
            {[
              ['bi-person-plus', 'Create your profile', 'Register once and keep your details ready for every application.'],
              ['bi-search', 'Find the right role', 'Search by keyword, location or industry and read the full details.'],
              ['bi-send-check', 'Apply', 'Found the right role? Submit your application online in a few clicks.'],
            ].map(([icon, title, text], i) => (
              <div className="hm-step reveal" key={title}>
                <span className="hm-step__no">0{i + 1}</span>
                <span className="hm-step__icon"><i className={`bi ${icon}`}></i></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  )
}

export default Home
