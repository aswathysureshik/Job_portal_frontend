import './Dashboard.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

function Dashboard() {
  const navigate = useNavigate()

  const [permissions, setPermissions] = useState([])
  const [userRole, setUserRole] = useState('')
  const [analytics, setAnalytics] = useState({})
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  async function fetchDashboard() {
    try {
      setLoading(true)
      setErrorMessage('')

      const [permissionResponse, analyticsResponse] = await Promise.all([
        api.get('/permissions/my-permissions/'),
        api.get('/accounts/dashboard-analytics/')
      ])

      setPermissions(permissionResponse.data.permissions || [])
      setUserRole(permissionResponse.data.role || '')
      setAnalytics(analyticsResponse.data || {})
    } catch (error) {
      setErrorMessage(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Unable to load dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  function hasPermission(permissionCode) {
    return permissions.some(
      (permission) =>
        permission.permission_code === permissionCode &&
        permission.is_granted === true
    )
  }

  function StatCard({ title, value, icon, color, subtitle }) {
    return (
      <div className="pro-stat-card">
        <div className={`pro-stat-icon ${color}`}>
          <i className={`bi ${icon}`}></i>
        </div>

        <div className="pro-stat-content">
          <p>{title}</p>
          <h2>{value ?? 0}</h2>
          {subtitle && <span>{subtitle}</span>}
        </div>
      </div>
    )
  }

  const canManageJobs = hasPermission('MANAGE_JOBS')
  const canViewApplicants = hasPermission('VIEW_APPLICANTS')
  const canManageUsers = hasPermission('MANAGE_STAFF')
  const canDownloadData = hasPermission('DOWNLOAD_DATA')

  const canManagePermissions =
    ['SYSTEM_ADMIN', 'ADMIN'].includes(userRole) && canManageUsers

  const monthlyData = analytics.monthly_applications || []

  const maxApplications = Math.max(
    ...monthlyData.map((item) => item.total || 0),
    1
  )

  const hasJobAnalytics = canManageJobs && analytics.jobs
  const hasApplicantAnalytics = canViewApplicants && analytics.applicants
  const hasApplicationAnalytics = canViewApplicants && analytics.applications
  const hasCompanyAnalytics = canManageJobs && analytics.companies
  const hasUserAnalytics = canManageUsers && analytics.users

  const hasAnyAnalytics =
    hasJobAnalytics ||
    hasApplicantAnalytics ||
    hasApplicationAnalytics ||
    hasCompanyAnalytics ||
    hasUserAnalytics

  return (
    <div className="professional-dashboard">

      {/* Header */}
      <div className="pro-dashboard-header">
        <div>
          <span className="pro-dashboard-label">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Monitor your recruitment activities and portal performance.</p>
        </div>

      </div>

      {loading && (
        <div className="pro-loading">
          Loading dashboard analytics...
        </div>
      )}

      {!loading && errorMessage && (
        <div className="pro-error">{errorMessage}</div>
      )}

      {!loading && !errorMessage && (
        <>
          {/* Main statistics */}
          {hasAnyAnalytics && (
            <div className="pro-stat-grid">

              {hasJobAnalytics && (
                <StatCard
                  title="Total Jobs"
                  value={analytics.jobs.total}
                  icon="bi-briefcase"
                  color="blue"
                  subtitle={`${analytics.jobs.open} currently open`}
                />
              )}

              {hasApplicantAnalytics && (
                <StatCard
                  title="Total Applicants"
                  value={analytics.applicants.total}
                  icon="bi-people"
                  color="purple"
                  subtitle="Active candidate profiles"
                />
              )}

              {hasApplicationAnalytics && (
                <StatCard
                  title="Applications Received"
                  value={analytics.applications.total}
                  icon="bi-file-earmark-text"
                  color="green"
                  subtitle="Total active applications"
                />
              )}

              {hasCompanyAnalytics && (
                <StatCard
                  title="Companies"
                  value={analytics.companies.total}
                  icon="bi-building"
                  color="orange"
                  subtitle="Registered companies"
                />
              )}

              {hasUserAnalytics && (
                <StatCard
                  title="Total Users"
                  value={analytics.users.total}
                  icon="bi-person-badge"
                  color="blue"
                  subtitle="Active user accounts"
                />
              )}

            </div>
          )}

          {!hasAnyAnalytics && (
            <div className="pro-empty">
              No dashboard statistics are available for your permissions.
            </div>
          )}

          {/* Job and application overview */}
          <div className="pro-dashboard-columns">

            {hasJobAnalytics && (
              <div className="pro-panel">
                <div className="pro-panel-heading">
                  <div>
                    <h3>Job Overview</h3>
                    <p>Current job posting status</p>
                  </div>

                  <button onClick={() => navigate('/dashboard/jobs')}>
                    View jobs <i className="bi bi-arrow-up-right"></i>
                  </button>
                </div>

                <div className="pro-status-list">
                  <div>
                    <span className="pro-status-dot open"></span>
                    <span>Open Jobs</span>
                    <strong>{analytics.jobs.open}</strong>
                  </div>

                  <div>
                    <span className="pro-status-dot draft"></span>
                    <span>Draft Jobs</span>
                    <strong>{analytics.jobs.draft}</strong>
                  </div>

                  <div>
                    <span className="pro-status-dot closed"></span>
                    <span>Closed Jobs</span>
                    <strong>{analytics.jobs.closed}</strong>
                  </div>
                </div>
              </div>
            )}

            {hasApplicationAnalytics && (
              <div className="pro-panel">
                <div className="pro-panel-heading">
                  <div>
                    <h3>Application Overview</h3>
                    <p>Application sharing status</p>
                  </div>

                  <button
                    onClick={() => navigate('/dashboard/applicant-review')}
                  >
                    View applicants <i className="bi bi-arrow-up-right"></i>
                  </button>
                </div>

                <div className="pro-application-summary">
                  <div>
                    <span>Sent to companies</span>
                    <strong>{analytics.applications.sent}</strong>
                  </div>

                  <div>
                    <span>Pending to send</span>
                    <strong>{analytics.applications.not_sent}</strong>
                  </div>
                </div>

                <div className="pro-progress-track">
                  <div
                    style={{
                      width: `${
                        analytics.applications.total
                          ? (analytics.applications.sent /
                              analytics.applications.total) * 100
                          : 0
                      }%`
                    }}
                  ></div>
                </div>
              </div>
            )}

          </div>

          {/* Monthly chart */}
          {canViewApplicants && analytics.monthly_applications && (
            <div className="pro-panel pro-chart-panel">
              <div className="pro-panel-heading">
                <div>
                  <h3>Application Trends</h3>
                  <p>Monthly application activity</p>
                </div>
              </div>

              {monthlyData.length === 0 ? (
                <div className="pro-empty">
                  No application data available.
                </div>
              ) : (
                <div className="pro-chart">
                  {monthlyData.map((item) => (
                    <div className="pro-chart-column" key={item.month}>
                      <strong>{item.total}</strong>

                      <div className="pro-chart-bar-area">
                        <div
                          className="pro-chart-bar"
                          style={{
                            height: `${Math.max(
                              4,
                              ((item.total || 0) / maxApplications) * 100
                            )}%`
                          }}
                        ></div>
                      </div>

                      <span>{item.month}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recent activities */}
          <div className="pro-dashboard-columns">

            {canManageJobs && analytics.recent_jobs && (
              <div className="pro-panel">
                <div className="pro-panel-heading">
                  <div>
                    <h3>Recent Job Postings</h3>
                    <p>Latest jobs added to the portal</p>
                  </div>
                </div>

                {analytics.recent_jobs.length === 0 ? (
                  <div className="pro-empty">No recent jobs.</div>
                ) : (
                  <div className="pro-recent-list">
                    {analytics.recent_jobs.map((job) => (
                      <div className="pro-recent-item" key={job.id}>
                        <div className="pro-recent-icon">
                          <i className="bi bi-briefcase"></i>
                        </div>

                        <div className="pro-recent-info">
                          <strong>{job.title}</strong>
                          <span>{job.company}</span>
                        </div>

                        <span className={`pro-job-badge ${job.status.toLowerCase()}`}>
                          {job.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {canViewApplicants && analytics.recent_applications && (
              <div className="pro-panel">
                <div className="pro-panel-heading">
                  <div>
                    <h3>Recent Applications</h3>
                    <p>Latest applications received</p>
                  </div>
                </div>

                {analytics.recent_applications.length === 0 ? (
                  <div className="pro-empty">No recent applications.</div>
                ) : (
                  <div className="pro-recent-list">
                    {analytics.recent_applications.map((application) => (
                      <div className="pro-recent-item" key={application.id}>
                        <div className="pro-recent-icon applicant">
                          <i className="bi bi-person"></i>
                        </div>

                        <div className="pro-recent-info">
                          <strong>
                            {application.applicant || 'Applicant'}
                          </strong>
                          <span>{application.job}</span>
                        </div>

                        <span className={`pro-job-badge ${
                          application.sent ? 'sent' : 'pending'
                        }`}>
                          {application.sent ? 'Sent' : 'Pending'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Quick Access */}
          <div className="pro-quick-access">
            <h3>Quick Access</h3>

            <div className="pro-quick-links">

              {canManageJobs && (
                <button onClick={() => navigate('/dashboard/jobs')}>
                  <i className="bi bi-briefcase"></i>
                  Jobs
                  <i className="bi bi-arrow-up-right"></i>
                </button>
              )}

              {canViewApplicants && (
                <button
                  onClick={() => navigate('/dashboard/applicant-review')}
                >
                  <i className="bi bi-people"></i>
                  Applications
                  <i className="bi bi-arrow-up-right"></i>
                </button>
              )}

              {canManageUsers && (
                <button onClick={() => navigate('/dashboard/users')}>
                  <i className="bi bi-person-gear"></i>
                  Users
                  <i className="bi bi-arrow-up-right"></i>
                </button>
              )}

              {canManagePermissions && (
                <button onClick={() => navigate('/dashboard/permissions')}>
                  <i className="bi bi-shield-check"></i>
                  Permissions
                  <i className="bi bi-arrow-up-right"></i>
                </button>
              )}

              {canDownloadData && (
                <button onClick={() => navigate('/dashboard/exports')}>
                  <i className="bi bi-file-earmark-excel"></i>
                  Exports
                  <i className="bi bi-arrow-up-right"></i>
                </button>
              )}

            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Dashboard
