import './ResetPassword.css'
import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'

function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [formData, setFormData] = useState({
    new_password: '',
    confirm_password: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value
    })

    setErrors({})
    setErrorMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setErrors({})
    setErrorMessage('')
    setSuccessMessage('')

    if (!token) {
      setErrorMessage('Invalid or missing password reset link.')
      return
    }

    if (formData.new_password !== formData.confirm_password) {
      setErrorMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/accounts/reset-password/', {
        token: token,
        new_password: formData.new_password
      })

      setSuccessMessage(
        response.data.message || 'Your password has been reset successfully.'
      )

      setFormData({
        new_password: '',
        confirm_password: ''
      })

    } catch (error) {
      if (error.response) {
        const data = error.response.data

        if (data.new_password) {
          setErrors(data)
        } else if (data.token || data.non_field_errors) {
          const tokenError = data.token
          const message = Array.isArray(tokenError)
            ? tokenError.join(' ')
            : tokenError

          setErrorMessage(
            message ||
            data.non_field_errors?.join(' ') ||
            'Unable to reset password.'
          )
        } else {
          setErrorMessage(
            data.message || 'Unable to reset password. Please try again.'
          )
        }
      } else {
        setErrorMessage('Unable to connect to the server. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="reset-password-section">
      <div className="reset-password-container">

        <h2>Reset Password</h2>

        <p className="reset-password-subtitle">
          Enter your new password below.
        </p>

        {successMessage ? (
          <div className="success-message">
            <p>{successMessage}</p>
            <Link to="/login">Go to Login</Link>
          </div>
        ) : (
          <>
            {errorMessage && (
              <div className="error-message">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label htmlFor="new_password">
                  New Password
                </label>

                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="new_password"
                    name="new_password"
                    placeholder="Enter new password"
                    value={formData.new_password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
                  </button>
                </div>

                {errors.new_password && (
                  <small className="field-error">
                    {Array.isArray(errors.new_password)
                      ? errors.new_password.join(' ')
                      : errors.new_password}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirm_password">
                  Confirm Password
                </label>

                <input
                  type="password"
                  id="confirm_password"
                  name="confirm_password"
                  placeholder="Confirm your new password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="primary-btn"
                disabled={loading}
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

            </form>
          </>
        )}

      </div>
    </section>
  )
}

export default ResetPassword
