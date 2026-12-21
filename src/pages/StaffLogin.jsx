
import AuthSide from '../components/AuthSide'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function StaffLogin() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value,
    })

    setErrorMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setErrorMessage('')
    setLoading(true)

    try {
      const response = await api.post('/accounts/login/', formData)

      const { access, refresh, user } = response.data

      const allowedRoles = ['SYSTEM_ADMIN', 'ADMIN', 'STAFF']

      if (!allowedRoles.includes(user.role)) {
        setErrorMessage(
          'Access denied. Please use the Applicant Login page.'
        )
        return
      }

      // Clear previous session
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')

      sessionStorage.removeItem('access_token')
      sessionStorage.removeItem('refresh_token')
      sessionStorage.removeItem('user')

      // Store login details
      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('access_token', access)
      storage.setItem('refresh_token', refresh)
      storage.setItem('user', JSON.stringify(user))

      // All staff roles use the common dashboard
      navigate('/dashboard')

    } catch (error) {
      if (error.response) {
        const data = error.response.data

        if (data.non_field_errors) {
          setErrorMessage(data.non_field_errors.join(' '))
        } else if (data.detail) {
          setErrorMessage(data.detail)
        } else {
          setErrorMessage('Invalid username or password.')
        }
      } else {
        setErrorMessage(
          'Unable to connect to the server. Please try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="login-section">
      <div className="login-container">

        <AuthSide variant="staff" />

        <div className="login-form-container">
          <h2>Staff Login</h2>

          <p className="login-subtitle">
            Enter your staff account details to continue.
          </p>

          {errorMessage && (
            <div className="error-message">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label htmlFor="staff-username">Username</label>

              <input
                type="text"
                id="staff-username"
                name="username"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="staff-password">Password</label>

              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="staff-password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={
                    showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'
                  }></i>
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                />
                Remember me
              </label>
            </div>

            <button
              type="submit"
              className="primary-btn login-submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

          </form>

          <p className="register-text">
            Are you an applicant?{' '}
            <a href="/login">Applicant Login</a>
          </p>
        </div>

      </div>
    </section>
  )
}

export default StaffLogin
