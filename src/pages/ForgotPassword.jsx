
import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'


function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setSuccessMessage('')
    setErrorMessage('')

    try {
      const response = await api.post('/accounts/forgot-password/', {
        email: email.trim()
      })

      setSuccessMessage(
        response.data.message ||
        'If an account exists with this email, password reset instructions have been sent.'
      )

      setEmail('')
    } catch (error) {
      if (error.response) {
        const data = error.response.data

        if (data.email) {
          setErrorMessage(
            Array.isArray(data.email)
              ? data.email.join(' ')
              : data.email
          )
        } else {
          setErrorMessage(
            data.message ||
            data.detail ||
            'Unable to send reset instructions. Please try again.'
          )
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
    <section className="forgot-section">
      <div className="forgot-container">

        <div className="forgot-icon">
          <i className="bi bi-shield-lock"></i>
        </div>

        <h2>Forgot Your Password?</h2>

        <p>
          Enter your registered email address. We will send you
          instructions to reset your password.
        </p>

        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              type="email"
              id="forgot-email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-btn forgot-submit"
            disabled={loading}
          >
            {loading ? 'Sending Instructions...' : 'Send Reset Instructions'}
          </button>
        </form>

        <Link to="/login" className="forgot-back">
          <i className="bi bi-arrow-left"></i> Back to Login
        </Link>

      </div>
    </section>
  )
}

export default ForgotPassword
