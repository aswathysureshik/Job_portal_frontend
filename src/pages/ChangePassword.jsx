
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function ChangePassword() {
  const navigate = useNavigate()

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setPasswordData(previous => ({
      ...previous,
      [name]: value
    }))

    setErrorMessage('')
  }

  function togglePassword(field) {
    setShowPasswords(previous => ({
      ...previous,
      [field]: !previous[field]
    }))
  }

  function getErrorMessage(error) {
    const errors = error.response?.data

    if (!errors) {
      return error.message || 'Unable to change password.'
    }

    if (typeof errors.message === 'string') return errors.message
    if (typeof errors.detail === 'string') return errors.detail

    return Object.entries(errors)
      .map(([key, value]) => {
        return `${key}: ${Array.isArray(value) ? value.join(', ') : String(value)}`
      })
      .join('\n')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (loading) return

    setErrorMessage('')
    setSuccessMessage('')

    if (
      !passwordData.current_password ||
      !passwordData.new_password ||
      !passwordData.confirm_password
    ) {
      setErrorMessage('Please fill in all password fields.')
      return
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      setErrorMessage('New password and confirm password do not match.')
      return
    }

    if (passwordData.current_password === passwordData.new_password) {
      setErrorMessage('New password must be different from your current password.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/accounts/change-password/', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      })

      setSuccessMessage(
        response.data.message || 'Password changed successfully.'
      )

      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      })

      setShowPasswords({
        current: false,
        new: false,
        confirm: false
      })

    } catch (error) {
      console.error('Password change error:', error)
      setErrorMessage(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="container section">
      <div className="applicant-profile-page">

        <div className="applicant-profile-header">
          <div>
            <h1>Change Password</h1>
            <p>Update your account password securely.</p>
          </div>

          <Link to="/applicant-profile" className="back-jobs-link">
            Back to Profile
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="applicant-profile-form"
        >

          <h2>Account Security</h2>

          <p>
            Enter your current password and choose a new password.
          </p>

          <div className="profile-form-grid">

            <div className="application-field">
              <label>Current Password *</label>

              <div className="password-input">
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  name="current_password"
                  value={passwordData.current_password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePassword('current')}
                >
                  <i className={
                    showPasswords.current
                      ? 'bi bi-eye-slash'
                      : 'bi bi-eye'
                  }></i>
                </button>
              </div>
            </div>

            <div className="application-field">
              <label>New Password *</label>

              <div className="password-input">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  name="new_password"
                  value={passwordData.new_password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePassword('new')}
                >
                  <i className={
                    showPasswords.new
                      ? 'bi bi-eye-slash'
                      : 'bi bi-eye'
                  }></i>
                </button>
              </div>
            </div>

            <div className="application-field">
              <label>Confirm New Password *</label>

              <div className="password-input">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  name="confirm_password"
                  value={passwordData.confirm_password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePassword('confirm')}
                >
                  <i className={
                    showPasswords.confirm
                      ? 'bi bi-eye-slash'
                      : 'bi bi-eye'
                  }></i>
                </button>
              </div>
            </div>

          </div>

          {errorMessage && (
            <div className="application-error">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="application-success">
              {successMessage}
            </div>
          )}

          <div className="application-actions">

            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate('/applicant-profile')}
              disabled={loading}
            >
              Cancel
            </button>

          </div>

        </form>

      </div>
    </section>
  )
}

export default ChangePassword
