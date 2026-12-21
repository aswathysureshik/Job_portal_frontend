
import { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'
import './VerifyEmail.css'

function VerifyEmail() {

  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [success, setSuccess] = useState(false)

  const requestStarted = useRef(false)

  useEffect(() => {

    if (requestStarted.current) return

    requestStarted.current = true

    if (!token) {
      setMessage('The verification link is invalid or incomplete.')
      setLoading(false)
      return
    }

    api.post('/accounts/verify-email/', { token })
      .then((response) => {
        setMessage(response.data.message)
        setSuccess(true)
      })
      .catch((error) => {
        setMessage(
          error.response?.data?.message ||
          'Email verification failed. Please try again.'
        )
      })
      .finally(() => {
        setLoading(false)
      })

  }, [token])

  return (
    <section className="verify-email-section">

      <div className="verify-email-card">

        <div className={`verify-email-icon ${loading ? 'loading' : success ? 'success' : 'error'}`}>

          {loading ? (
            <i className="bi bi-envelope"></i>
          ) : success ? (
            <i className="bi bi-check-lg"></i>
          ) : (
            <i className="bi bi-exclamation-lg"></i>
          )}

        </div>

        <div className="verify-email-content">

          <span className="verify-email-brand">
            SMEC
          </span>

          <h1>
            {loading
              ? 'Verifying Your Email'
              : success
                ? 'Email Verified!'
                : 'Verification Failed'}
          </h1>

          <p className="verify-email-description">
            {loading
              ? 'Please wait while we verify your email address. This will only take a moment.'
              : message}
          </p>

          {loading && (
            <div className="verify-loading">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          {!loading && success && (
            <>
              <p className="verify-email-extra">
                Your email address has been successfully verified.
                You can now log in to your SMEC account.
              </p>

              <Link to="/login" className="verify-email-button">
                Go to Login
                <i className="bi bi-arrow-right"></i>
              </Link>
            </>
          )}

          {!loading && !success && (
            <>
              <p className="verify-email-extra">
                The link may have expired or already been used.
                Please register again or contact support if you need assistance.
              </p>

              <Link to="/register" className="verify-email-button">
                Back to Register
                <i className="bi bi-arrow-right"></i>
              </Link>
            </>
          )}

          <div className="verify-email-footer">
            © {new Date().getFullYear()} SMEC. All rights reserved.
          </div>

        </div>

      </div>

    </section>
  )
}

export default VerifyEmail
