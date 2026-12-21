
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'

function JobApplication() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [jobForm, setJobForm] = useState(null)

  const [applicantDetails, setApplicantDetails] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    education_level: '',
    qualification: '',
    experience_years: '',
    skills: ''
  })

  const [existingResumeName, setExistingResumeName] = useState('')
  const [resumeFile, setResumeFile] = useState(null)

  const [answers, setAnswers] = useState({})
  const [answerFiles, setAnswerFiles] = useState({})

  const [consent, setConsent] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Fetch job form and applicant profile
  useEffect(() => {
    let mounted = true

    const fetchData = async () => {
      setLoading(true)
      setErrorMessage('')

      try {
        const formResponse = await api.get(
          `/applications/jobs/${id}/form/`
        )

        if (mounted) {
          setJobForm(formResponse.data)
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(
            error.response?.data?.message ||
            'Unable to load the job application form.'
          )
        }
      }

      try {
        const profileResponse = await api.get(
          '/applications/prefill/'
        )

        if (!mounted) return

        const profile =
          profileResponse.data.profile || profileResponse.data

        setApplicantDetails({
          full_name: profile.full_name || '',
          email: profile.email || '',
          phone: profile.phone || '',
          address: profile.address || '',
          education_level: profile.education_level || '',
          qualification: profile.qualification || '',
          experience_years: profile.experience_years ?? '',
          skills: profile.skills || ''
        })

        setExistingResumeName(
          profile.resume?.file_name || ''
        )

      } catch (error) {
        if (mounted) {
          setErrorMessage(
            error.response?.data?.message ||
            'Unable to load applicant details.'
          )
        }
      }

      if (mounted) {
        setLoading(false)
      }
    }

    fetchData()

    return () => {
      mounted = false
    }
  }, [id])

  // Applicant details change
  const handleApplicantChange = (e) => {
    const { name, value } = e.target

    setApplicantDetails((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  // Validate selected resume
  const handleResumeChange = (e) => {
    const file = e.target.files[0]

    if (!file) return

    const allowedExtensions = ['pdf', 'docx']
    const extension = file.name.split('.').pop().toLowerCase()

    if (!allowedExtensions.includes(extension)) {
      setErrorMessage('Only PDF and DOCX resumes are allowed.')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('Resume file size must not exceed 2 MB.')
      e.target.value = ''
      return
    }

    setResumeFile(file)
    setErrorMessage('')
  }

  // Dynamic answer change
  const handleAnswerChange = (fieldId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [fieldId]: value
    }))
  }

  // Dynamic file answer change
  const handleAnswerFileChange = (fieldId, file) => {
    if (!file) return

    const allowedExtensions = [
      'pdf',
      'docx',
      'jpg',
      'jpeg',
      'png'
    ]

    const extension = file.name.split('.').pop().toLowerCase()

    if (!allowedExtensions.includes(extension)) {
      setErrorMessage(
        'Only PDF, DOCX, JPG, JPEG and PNG files are allowed.'
      )
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('File size must not exceed 5 MB.')
      return
    }

    setAnswerFiles((prev) => ({
      ...prev,
      [fieldId]: file
    }))

    setErrorMessage('')
  }

  // Validate applicant details and resume
  const validateApplicantDetails = () => {
    for (const value of Object.values(applicantDetails)) {
      if (
        value === null ||
        value === undefined ||
        String(value).trim() === ''
      ) {
        setErrorMessage('Please fill in all applicant details.')
        return false
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantDetails.email)) {
      setErrorMessage('Please enter a valid email address.')
      return false
    }

    if (Number(applicantDetails.experience_years) < 0) {
      setErrorMessage('Experience years cannot be negative.')
      return false
    }

    if (!existingResumeName && !resumeFile) {
      setErrorMessage('Please upload your resume before continuing.')
      return false
    }

    setErrorMessage('')
    return true
  }

  // Move to next step
  const handleNext = () => {
    if (!validateApplicantDetails()) return

    setCurrentStep(2)
    setErrorMessage('')
    window.scrollTo(0, 0)
  }

  // Move back to applicant details
  const handleBack = () => {
    setCurrentStep(1)
    setErrorMessage('')
    window.scrollTo(0, 0)
  }

  // Validate dynamic answers and consent
  const validateAnswers = () => {
    const fields = jobForm?.fields || []

    for (const field of fields) {

      if (field.field_type === 'FILE') {
        if (field.is_required && !answerFiles[field.id]) {
          setErrorMessage(`${field.label} is required.`)
          return false
        }

        continue
      }

      const value = answers[field.id]

      if (
        field.is_required &&
        (
          value === undefined ||
          value === null ||
          value === '' ||
          (Array.isArray(value) && value.length === 0) ||
          (typeof value === 'string' && value.trim() === '')
        )
      ) {
        setErrorMessage(`${field.label} is required.`)
        return false
      }
    }

    if (!consent) {
      setErrorMessage(
        'Please provide your consent before submitting.'
      )
      return false
    }

    setErrorMessage('')
    return true
  }

  // Submit application
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateAnswers()) return

    if (!existingResumeName && !resumeFile) {
      setCurrentStep(1)
      setErrorMessage('Please upload your resume before submitting.')
      return
    }

    try {
      setSubmitting(true)
      setErrorMessage('')
      setSuccessMessage('')

      const fields = jobForm?.fields || []

      const formattedAnswers = fields
        .filter((field) => {
          if (field.field_type === 'FILE') {
            return Boolean(answerFiles[field.id])
          }

          return answers[field.id] !== undefined
        })
        .map((field) => ({
          field_id: field.id,
          value: field.field_type === 'FILE'
            ? null
            : answers[field.id]
        }))

      const formData = new FormData()

      formData.append(
        'applicant_details',
        JSON.stringify({
          ...applicantDetails,
          experience_years: Number(
            applicantDetails.experience_years
          )
        })
      )

      formData.append(
        'answers',
        JSON.stringify(formattedAnswers)
      )

      formData.append('consent', String(consent))

      // Include resume only when a new file is selected
      if (resumeFile) {
        formData.append('resume', resumeFile)
      }

      // Append dynamic FILE answers
      Object.entries(answerFiles).forEach(([fieldId, file]) => {
        formData.append(`answer_file_${fieldId}`, file)
      })

      const response = await api.post(
        `/applications/jobs/${id}/apply/`,
        formData
      )

      setSuccessMessage(
        response.data.message ||
        'Application submitted successfully.'
      )

      setTimeout(() => {
        navigate('/my-applications')
      }, 1500)

    } catch (error) {
      const data = error.response?.data

      setErrorMessage(
        data?.message ||
        data?.error ||
        'Unable to submit your application. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Render dynamic questions
  const renderQuestion = (field) => {
    const value = answers[field.id]

    switch (field.field_type) {

      case 'SHORT_ANSWER':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) =>
              handleAnswerChange(field.id, e.target.value)
            }
            required={field.is_required}
          />
        )

      case 'PARAGRAPH':
        return (
          <textarea
            rows="4"
            value={value || ''}
            onChange={(e) =>
              handleAnswerChange(field.id, e.target.value)
            }
            required={field.is_required}
          />
        )

      case 'NUMBER':
        return (
          <input
            type="number"
            value={value ?? ''}
            onChange={(e) =>
              handleAnswerChange(field.id, e.target.value)
            }
            required={field.is_required}
          />
        )

      case 'DATE':
        return (
          <input
            type="date"
            value={value || ''}
            onChange={(e) =>
              handleAnswerChange(field.id, e.target.value)
            }
            required={field.is_required}
          />
        )

      case 'MULTIPLE_CHOICE':
        return (
          <div className="application-options">
            {(field.options || []).map((option, index) => (
              <label key={index}>
                <input
                  type="radio"
                  name={`field-${field.id}`}
                  value={option}
                  checked={value === option}
                  onChange={() =>
                    handleAnswerChange(field.id, option)
                  }
                  required={field.is_required}
                />
                {option}
              </label>
            ))}
          </div>
        )

      case 'CHECKBOXES':
        return (
          <div className="application-options">
            {(field.options || []).map((option, index) => (
              <label key={index}>
                <input
                  type="checkbox"
                  checked={(value || []).includes(option)}
                  onChange={(e) => {
                    const currentValues = value || []

                    const updatedValues = e.target.checked
                      ? [...currentValues, option]
                      : currentValues.filter(
                          (item) => item !== option
                        )

                    handleAnswerChange(field.id, updatedValues)
                  }}
                />
                {option}
              </label>
            ))}
          </div>
        )

      case 'DROPDOWN':
        return (
          <select
            value={value || ''}
            onChange={(e) =>
              handleAnswerChange(field.id, e.target.value)
            }
            required={field.is_required}
          >
            <option value="">Select an option</option>

            {(field.options || []).map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        )

      case 'FILE':
        return (
          <div>
            <input
              type="file"
              accept=".pdf,.docx,.jpg,.jpeg,.png"
              onChange={(e) =>
                handleAnswerFileChange(field.id, e.target.files[0])
              }
              required={field.is_required && !answerFiles[field.id]}
            />

            {answerFiles[field.id] && (
              <p>
                Selected file:{' '}
                <strong>{answerFiles[field.id].name}</strong>
              </p>
            )}

            <small>
              PDF, DOCX, JPG, JPEG or PNG. Maximum file size: 5 MB.
            </small>
          </div>
        )

      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="container section">
        Loading application form...
      </div>
    )
  }

  if (!jobForm) {
    return (
      <div className="container section">
        <p>{errorMessage || 'Application form is unavailable.'}</p>
      </div>
    )
  }

  const fields = jobForm.fields || []

  return (
    <div className="container section">
      <div className="application-container">

        {errorMessage && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Step 1: Applicant Details */}
          {currentStep === 1 && (
            <div className="application-section">

              <h3>Applicant Details</h3>

              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  value={applicantDetails.full_name}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={applicantDetails.email}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={applicantDetails.phone}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Address *</label>
                <textarea
                  name="address"
                  value={applicantDetails.address}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Education Level *</label>
                <select
                  name="education_level"
                  value={applicantDetails.education_level}
                  onChange={handleApplicantChange}
                  required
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

              <div className="form-group">
                <label>Qualification *</label>
                <input
                  type="text"
                  name="qualification"
                  value={applicantDetails.qualification}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Experience (Years) *</label>
                <input
                  type="number"
                  name="experience_years"
                  min="0"
                  step="0.1"
                  value={applicantDetails.experience_years}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Skills *</label>
                <textarea
                  name="skills"
                  value={applicantDetails.skills}
                  onChange={handleApplicantChange}
                  required
                />
              </div>

              {/* Mandatory Resume */}
              <div className="form-group">
                <label>Resume *</label>

                {existingResumeName && !resumeFile && (
                  <div>
                    <p>
                      Current profile resume:{' '}
                      <strong>{existingResumeName}</strong>
                    </p>

                    <small>
                      This resume will be used for your application.
                    </small>
                  </div>
                )}

                {resumeFile && (
                  <p>
                    Selected resume:{' '}
                    <strong>{resumeFile.name}</strong>
                  </p>
                )}

                <label htmlFor="application-resume">
                  {existingResumeName
                    ? 'Change Resume'
                    : 'Upload Resume'}
                </label>

                <input
                  id="application-resume"
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleResumeChange}
                  required={!existingResumeName && !resumeFile}
                />

                <small>
                  PDF or DOCX only. Maximum file size: 2 MB.
                  {existingResumeName
                    ? ' Selecting a new resume will replace your profile resume.'
                    : ' Resume upload is mandatory.'}
                </small>
              </div>

              <div className="application-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleNext}
                >
                  Next
                </button>
              </div>

            </div>
          )}

          {/* Step 2: Job Questions and Consent */}
          {currentStep === 2 && (
            <div className="application-section">

              {fields.map((field) => (
                <div className="form-group" key={field.id}>

                  <label>
                    {field.label} {field.is_required && '*'}
                  </label>

                  {field.help_text && (
                    <small>{field.help_text}</small>
                  )}

                  {renderQuestion(field)}

                </div>
              ))}

              <div className="form-group consent-group">
                <label>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span className="required-star">*</span>
                  I confirm that the information provided is accurate
                  and I consent to the processing of my application
                  details.
                </label>
              </div>

              <div className="application-actions">

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleBack}
                  disabled={submitting}
                >
                  Back
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Submitting...'
                    : 'Submit Application'}
                </button>

              </div>

            </div>
          )}

        </form>
      </div>
    </div>
  )
}

export default JobApplication
