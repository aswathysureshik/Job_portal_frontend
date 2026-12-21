
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function ApplicantProfile() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    education_level: '',
    qualification: '',
    experience_years: '',
    skills: ''
  })

  const [resume, setResume] = useState(null)
  const [existingResume, setExistingResume] = useState(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Load applicant profile
  useEffect(() => {
    let isMounted = true

    async function fetchProfile() {
      try {
        const response = await api.get('/applications/profile/')

        if (!isMounted) return

        const data = response.data

        setFormData({
          full_name: data.full_name || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          education_level: data.education_level || '',
          qualification: data.qualification || '',
          experience_years: data.experience_years ?? '',
          skills: data.skills || ''
        })

        setExistingResume({
          uploaded: Boolean(
            data.resume_uploaded ||
            data.resume_path ||
            data.resume_original_name
          ),
          file_name: data.resume_original_name || ''
        })

      } catch (error) {
        console.error('Profile loading error:', error)

        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message ||
            error.response?.data?.detail ||
            'Unable to load your applicant profile.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      isMounted = false
    }
  }, [])

  // Update profile form fields
  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // Validate and select resume
  function handleResumeChange(event) {
    const file = event.target.files[0]

    setErrorMessage('')
    setSuccessMessage('')

    if (!file) {
      setResume(null)
      return
    }

    const allowedExtensions = ['pdf', 'docx']
    const extension = file.name.split('.').pop().toLowerCase()

    if (!allowedExtensions.includes(extension)) {
      setErrorMessage('Only PDF and DOCX files are allowed.')
      setResume(null)
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('Resume file size must not exceed 2 MB.')
      setResume(null)
      event.target.value = ''
      return
    }

    setResume(file)
  }

  // Format backend errors
  function getErrorMessage(error, fallback) {
    const errors = error.response?.data

    if (!errors) {
      return error.message || fallback
    }

    if (typeof errors.message === 'string') {
      return errors.message
    }

    if (typeof errors.detail === 'string') {
      return errors.detail
    }

    return Object.entries(errors)
      .map(([key, value]) => {
        let message = ''

        if (Array.isArray(value)) {
          message = value.join(', ')
        } else if (typeof value === 'object' && value !== null) {
          message = JSON.stringify(value)
        } else {
          message = String(value)
        }

        return `${key}: ${message}`
      })
      .join('\n')
  }

  // Submit profile
  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setErrorMessage('')
    setSuccessMessage('')

    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim()
    ) {
      setErrorMessage(
        'Full name, email and phone number are required.'
      )
      return
    }

    if (
      formData.experience_years !== '' &&
      Number(formData.experience_years) < 0
    ) {
      setErrorMessage('Experience cannot be negative.')
      return
    }

    const data = new FormData()

    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value)
    })

    if (resume) {
      data.append('resume', resume)
    }

    setSaving(true)

    try {
      const response = await api.patch(
        '/applications/profile/',
        data
      )

      const updatedProfile = response.data.profile

      if (updatedProfile) {
        setFormData((previous) => ({
          ...previous,
          full_name: updatedProfile.full_name ?? previous.full_name,
          email: updatedProfile.email ?? previous.email,
          phone: updatedProfile.phone ?? previous.phone,
          address: updatedProfile.address ?? previous.address,
          education_level:
            updatedProfile.education_level ?? previous.education_level,
          qualification:
            updatedProfile.qualification ?? previous.qualification,
          experience_years:
            updatedProfile.experience_years ?? '',
          skills: updatedProfile.skills ?? previous.skills
        }))

        setExistingResume({
          uploaded: Boolean(
            updatedProfile.resume_uploaded ||
            updatedProfile.resume_path ||
            updatedProfile.resume_original_name
          ),
          file_name: updatedProfile.resume_original_name || ''
        })
      } else if (resume) {
        const profileResponse = await api.get('/applications/profile/')
        const updatedData = profileResponse.data

        setExistingResume({
          uploaded: Boolean(
            updatedData.resume_uploaded ||
            updatedData.resume_path ||
            updatedData.resume_original_name
          ),
          file_name: updatedData.resume_original_name || ''
        })
      }

      setResume(null)

      const fileInput = document.getElementById('applicant-resume')

      if (fileInput) {
        fileInput.value = ''
      }

      setSuccessMessage(
        response.data.message || 'Profile updated successfully.'
      )

    } catch (error) {
      console.error('Profile update error:', error)

      setErrorMessage(
        getErrorMessage(error, 'Unable to update your profile.')
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="container section">
        <h2>Loading profile...</h2>
      </div>
    )
  }

  return (
    <section className="container section">
      <div className="applicant-profile-page">

        <div className="applicant-profile-header">
          <div>
            <h1>My Profile</h1>
            <p>View and update your applicant information.</p>
          </div>

          <div className="profile-header-actions">

            <Link to="/change-password" className="back-jobs-link">
              Change Password
            </Link>
          </div>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="applicant-profile-form"
        >

          <h2>Personal Information</h2>

          <div className="profile-form-grid">

            <div className="application-field">
              <label>Full Name *</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="application-field">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="application-field">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="application-field">
              <label>Address</label>
              <textarea
                name="address"
                rows="3"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

          </div>

          <h2>Education and Experience</h2>

          <div className="profile-form-grid">

            <div className="application-field">
              <label>Education Level</label>
              <select
                name="education_level"
                value={formData.education_level}
                onChange={handleChange}
              >
                <option value="">Select education level</option>
                <option value="SCHOOL">School</option>
                <option value="HIGHER_SECONDARY">Higher Secondary</option>
                <option value="CERTIFICATE">Certificate</option>
                <option value="DIPLOMA">Diploma</option>
                <option value="DEGREE">Degree</option>
                <option value="POSTGRADUATE">Postgraduate</option>
              </select>
            </div>

            <div className="application-field">
              <label>Qualification</label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                placeholder="e.g. B.Tech Computer Science"
              />
            </div>

            <div className="application-field">
              <label>Experience (Years)</label>
              <input
                type="number"
                name="experience_years"
                min="0"
                step="0.1"
                value={formData.experience_years}
                onChange={handleChange}
              />
            </div>

            <div className="application-field">
              <label>Skills</label>
              <textarea
                name="skills"
                rows="3"
                value={formData.skills}
                onChange={handleChange}
                placeholder="Python, Django, React, MySQL..."
              />
            </div>

          </div>

          <h2>Resume</h2>

          <div className="application-field">

            {existingResume?.uploaded ? (
              <p>
                Current resume:{' '}
                <strong>
                  {existingResume.file_name || 'Uploaded'}
                </strong>
              </p>
            ) : (
              <p>No resume uploaded yet.</p>
            )}

            <label>Upload or replace resume</label>

            <input
              type="file"
              id="applicant-resume"
              accept=".pdf,.docx"
              onChange={handleResumeChange}
            />

            <small>
              Accepted formats: PDF and DOCX. Maximum size: 2 MB.
            </small>

            {resume && (
              <p>Selected file: {resume.name}</p>
            )}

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
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>

        </form>

      </div>
    </section>
  )
}

export default ApplicantProfile