
import AuthSide from '../components/AuthSide'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Register() {
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
  })

  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [emailSentTo, setEmailSentTo] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value,
    })

    setErrors({})
    setSuccessMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setErrors({})
    setSuccessMessage('')
    setLoading(true)

    try {
      const response = await api.post('/accounts/register/', formData)

      setEmailSentTo(formData.email)
      setSuccessMessage(
        response.data.message || 'Verification email sent successfully.'
      )

      setFormData({
        full_name: '',
        username: '',
        email: '',
        password: '',
      })

    } catch (error) {
      if (error.response) {
        setErrors(error.response.data)
      } else {
        setErrors({
          general: 'Unable to connect to the server. Please try again.',
        })
      }
    } finally {
      setLoading(false)
    }
  }

  function displayError(field) {
    const error = errors[field]

    if (!error) {
      return null
    }

    return (
      <small className="field-error">
        {Array.isArray(error) ? error.join(' ') : error}
      </small>
    )
  }

  return (
    <section className="register-section">
      <div className="register-container">

        <AuthSide variant="register" />

        <div className="register-form-container">
          <h2>{successMessage ? 'Verify Your Email' : 'Create Account'}</h2>

          {successMessage ? (

            <div className="success-message">
              <i className="bi bi-envelope-check"></i>

              <h3>Verification Email Sent!</h3>

              <p>{successMessage}</p>

              <p>
                We have sent a verification link to:
              </p>

              <strong>{emailSentTo}</strong>

              <p>
                Please check your inbox and click the verification
                link to verify your email address.
              </p>

              <p>
                Your registration will be successful only after
                you verify your email.
              </p>

              <p>
                If you cannot find the email, please check your spam folder.
              </p>
            </div>

          ) : (

            <>
              <p className="register-subtitle">
                Fill in your details to create an applicant account.
              </p>

              {errors.general && (
                <div className="error-message">
                  {errors.general}
                </div>
              )}

              {errors.non_field_errors && (
                <div className="error-message">
                  {errors.non_field_errors.join(' ')}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="form-group">
                  <label htmlFor="full_name">Full Name</label>

                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    placeholder="Enter your full name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                  />

                  {displayError('full_name')}
                </div>

                <div className="form-group">
                  <label htmlFor="username">Username</label>

                  <input
                    type="text"
                    id="username"
                    name="username"
                    placeholder="Choose a username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />

                  {displayError('username')}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                  {displayError('email')}
                </div>

                <div className="form-group">
                  <label htmlFor="register-password">Password</label>

                  <div className="password-input">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="register-password"
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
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

                  {displayError('password')}
                </div>

                <button
                  type="submit"
                  className="primary-btn register-submit"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>

              </form>

              <p className="register-login-text">
                Already have an account? <Link to="/login">Login</Link>
              </p>
            </>

          )}

        </div>
      </div>
    </section>
  )
}

export default Register
