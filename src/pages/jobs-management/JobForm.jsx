
import { useEffect, useState } from 'react'
import api from '../../services/api'

function JobForm({ onCancel, onSuccess, existingJob }) {

  const [companies, setCompanies] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Job ID after saving
  const [currentJobId, setCurrentJobId] = useState(
    existingJob?.id || null
  )

  // Application form states
  const [savedForms, setSavedForms] = useState([])
  const [selectedSavedForm, setSelectedSavedForm] = useState('')
  const [assignedForm, setAssignedForm] = useState(null)
  const [assignedFields, setAssignedFields] = useState([])
  const [loadingForms, setLoadingForms] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [formError, setFormError] = useState('')

  const [formData, setFormData] = useState({
    company: '',
    title: '',
    category: '',
    employment_type: '',
    work_mode: '',
    openings: 1,
    experience_min: '',
    experience_max: '',
    min_education: '',
    key_skills: '',
    salary_min: '',
    salary_max: '',
    salary_period: '',
    salary_hidden: false,
    description: '',
    last_date: '',
    login_required: false,
    client_name_hidden: false,
    client_shown_as: '',
    location_ids: []
  })

  useEffect(() => {
    fetchOptions()
    fetchSavedForms()
  }, [])

  useEffect(() => {
    if (existingJob) {
      setCurrentJobId(existingJob.id)

      setFormData({
        company: existingJob.company || '',
        title: existingJob.title || '',
        category: existingJob.category || '',
        employment_type: existingJob.employment_type || '',
        work_mode: existingJob.work_mode || '',
        openings: existingJob.openings || 1,
        experience_min: existingJob.experience_min ?? '',
        experience_max: existingJob.experience_max ?? '',
        min_education: existingJob.min_education || '',
        key_skills: existingJob.key_skills || '',
        salary_min: existingJob.salary_min ?? '',
        salary_max: existingJob.salary_max ?? '',
        salary_period: existingJob.salary_period || '',
        salary_hidden: existingJob.salary_hidden || false,
        description: existingJob.description || '',
        last_date: existingJob.last_date || '',
        login_required: existingJob.login_required || false,
        client_name_hidden: existingJob.client_name_hidden || false,
        client_shown_as: existingJob.client_shown_as || '',
        location_ids: Array.isArray(existingJob.locations)
          ? existingJob.locations.map((item) =>
              typeof item === 'object' ? item.location : item
            )
          : []
      })

      fetchAssignedForm(existingJob.id)
    }
  }, [existingJob])

  async function fetchOptions() {
    try {
      const [
        companyResponse,
        categoryResponse,
        locationResponse
      ] = await Promise.all([
        api.get('/jobs/companies/'),
        api.get('/jobs/categories/'),
        api.get('/jobs/locations/')
      ])

      setCompanies(
        Array.isArray(companyResponse.data)
          ? companyResponse.data
          : companyResponse.data.results || []
      )

      setCategories(
        Array.isArray(categoryResponse.data)
          ? categoryResponse.data
          : categoryResponse.data.results || []
      )

      setLocations(
        Array.isArray(locationResponse.data)
          ? locationResponse.data
          : locationResponse.data.results || []
      )

    } catch (error) {
      console.error('Job options error:', error)
      setError('Unable to load companies, categories or locations.')
    }
  }

  // Fetch available saved forms
  async function fetchSavedForms() {
    try {
      setLoadingForms(true)
      setFormError('')

      const response = await api.get('/forms/saved/')

      const data = response.data

      setSavedForms(
        Array.isArray(data)
          ? data
          : Array.isArray(data.results)
            ? data.results
            : Array.isArray(data.forms)
              ? data.forms
              : []
      )

    } catch (error) {
      console.error('Saved forms error:', error)

      setFormError(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.response?.data?.error ||
        'Unable to load saved application forms.'
      )
    } finally {
      setLoadingForms(false)
    }
  }

  // Fetch form already assigned to job
  async function fetchAssignedForm(jobId) {
    if (!jobId) return

    try {
      setFormError('')

      const response = await api.get(
        `/forms/jobs/${jobId}/form/`
      )

      setAssignedForm(response.data.form)
      setAssignedFields(response.data.fields || [])

    } catch (error) {
      if (error.response?.status === 404) {
        setAssignedForm(null)
        setAssignedFields([])
      } else {
        console.error('Assigned form error:', error)

        setFormError(
          error.response?.data?.message ||
          error.response?.data?.detail ||
          error.response?.data?.error ||
          'Unable to load assigned form.'
        )
      }
    }
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  function handleLocationChange(e) {
    const selectedId = Number(e.target.value)

    setFormData((previous) => ({
      ...previous,
      location_ids: e.target.checked
        ? [...previous.location_ids, selectedId]
        : previous.location_ids.filter((id) => id !== selectedId)
    }))
  }

  // Save job details
  async function handleSubmit(e) {
    e.preventDefault()

    setLoading(true)
    setError('')

    const payload = {
      ...formData,
      company: Number(formData.company),
      category: formData.category ? Number(formData.category) : null,
      openings: Number(formData.openings),
      experience_min: formData.experience_min || null,
      experience_max: formData.experience_max || null,
      salary_min: formData.salary_min || null,
      salary_max: formData.salary_max || null,
      salary_period: formData.salary_period || null,
      last_date: formData.last_date || null
    }

    try {
      let response

      // Update if job already exists, otherwise create
      if (currentJobId) {
        response = await api.patch(
          `/jobs/jobs/${currentJobId}/`,
          payload
        )
      } else {
        response = await api.post(
          '/jobs/jobs/',
          payload
        )
      }

      const jobId = currentJobId || response.data.id

      if (!jobId) {
        throw new Error('Job ID was not returned by the server.')
      }

      setCurrentJobId(jobId)

      await fetchAssignedForm(jobId)

      alert(
        currentJobId
          ? 'Job details updated successfully.'
          : 'Job created successfully. You can now assign an application form.'
      )

    } catch (error) {
      console.error('Job save error:', error)

      const data = error.response?.data

      setError(
        typeof data === 'object' && data !== null
          ? Object.entries(data)
              .map(([field, messages]) =>
                `${field}: ${
                  Array.isArray(messages)
                    ? messages.join(', ')
                    : typeof messages === 'object'
                      ? JSON.stringify(messages)
                      : messages
                }`
              )
              .join(' | ')
          : error.message || 'Unable to save job details.'
      )

    } finally {
      setLoading(false)
    }
  }

  // Assign selected saved form to job
  async function handleAssignForm() {
    if (!selectedSavedForm) {
      setFormError('Please select an application form.')
      return
    }

    if (!currentJobId) {
      setFormError('Please save the job details first.')
      return
    }

    try {
      setAssigning(true)
      setFormError('')

      await api.post(
        `/forms/jobs/${currentJobId}/copy-saved/${selectedSavedForm}/`
      )

      // Fetch the assigned form again
      await fetchAssignedForm(currentJobId)

      setSelectedSavedForm('')

      alert('Application form assigned successfully.')

    } catch (error) {
      console.error('Form assignment error:', error)

      const data = error.response?.data

      setFormError(
        data?.message ||
        data?.detail ||
        data?.error ||
        (typeof data === 'object' && data !== null
          ? JSON.stringify(data)
          : 'Unable to assign application form.')
      )
    } finally {
      setAssigning(false)
    }
  }

  // Remove assigned form
  async function handleRemoveForm() {
    const confirmRemove = window.confirm(
      'Are you sure you want to remove this application form from the job?'
    )

    if (!confirmRemove) return

    try {
      setAssigning(true)
      setFormError('')

      await api.patch(
        `/forms/jobs/${currentJobId}/remove-form/`
      )

      setAssignedForm(null)
      setAssignedFields([])

      alert('Application form removed successfully.')

    } catch (error) {
      console.error('Remove form error:', error)

      setFormError(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.response?.data?.error ||
        'Unable to remove application form.'
      )
    } finally {
      setAssigning(false)
    }
  }

  // Finish job creation or editing
  function handleFinish() {
    onSuccess()
  }

  return (
    <div className="job-form-container">

      <div className="job-form-heading">
        <h2>{existingJob ? 'Edit Job Posting' : 'Create New Job'}</h2>
        <p>
          {existingJob
            ? 'Update the job details below.'
            : 'Enter the job details below.'}
        </p>
      </div>

      {error && (
        <div className="job-form-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        <div className="job-form-grid">

          <div className="job-form-field">
            <label>Job Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="job-form-field">
            <label>Company *</label>
            <select
              name="company"
              value={formData.company}
              onChange={handleChange}
              required
            >
              <option value="">Select Company</option>

              {companies.filter((item) =>
                item.is_active ||
                Number(item.id) === Number(formData.company)
              ).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="job-form-field">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>

              {categories.filter((item) =>
                item.is_active ||
                Number(item.id) === Number(formData.category)
              ).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="job-form-field">
            <label>Employment Type</label>
            <select
              name="employment_type"
              value={formData.employment_type}
              onChange={handleChange}
            >
              <option value="">Select Employment Type</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>
          </div>

          <div className="job-form-field">
            <label>Work Mode</label>
            <select
              name="work_mode"
              value={formData.work_mode}
              onChange={handleChange}
            >
              <option value="">Select Work Mode</option>
              <option value="ON_SITE">On Site</option>
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
            </select>
          </div>

          <div className="job-form-field">
            <label>Number of Openings *</label>
            <input
              type="number"
              name="openings"
              min="1"
              value={formData.openings}
              onChange={handleChange}
              required
            />
          </div>

          <div className="job-form-field">
            <label>Minimum Experience (Years)</label>
            <input
              type="number"
              name="experience_min"
              min="0"
              step="0.1"
              value={formData.experience_min}
              onChange={handleChange}
            />
          </div>

          <div className="job-form-field">
            <label>Maximum Experience (Years)</label>
            <input
              type="number"
              name="experience_max"
              min="0"
              step="0.1"
              value={formData.experience_max}
              onChange={handleChange}
            />
          </div>

          <div className="job-form-field">
            <label>Minimum Education</label>
            <select
              name="min_education"
              value={formData.min_education}
              onChange={handleChange}
            >
              <option value="">Select Education</option>
              <option value="SCHOOL">School</option>
              <option value="HIGHER_SECONDARY">Higher Secondary</option>
              <option value="CERTIFICATE">Certificate</option>
              <option value="DIPLOMA">Diploma</option>
              <option value="DEGREE">Degree</option>
              <option value="POSTGRADUATE">Postgraduate</option>
            </select>
          </div>

          <div className="job-form-field">
            <label>Minimum Salary</label>
            <input
              type="number"
              name="salary_min"
              min="0"
              step="0.01"
              value={formData.salary_min}
              onChange={handleChange}
            />
          </div>

          <div className="job-form-field">
            <label>Maximum Salary</label>
            <input
              type="number"
              name="salary_max"
              min="0"
              step="0.01"
              value={formData.salary_max}
              onChange={handleChange}
            />
          </div>

          <div className="job-form-field">
            <label>Salary Period</label>
            <select
              name="salary_period"
              value={formData.salary_period}
              onChange={handleChange}
            >
              <option value="">Select Period</option>
              <option value="MONTH">Monthly</option>
              <option value="YEAR">Yearly</option>
            </select>
          </div>

          <div className="job-form-field">
            <label>Application Last Date</label>
            <input
              type="date"
              name="last_date"
              value={formData.last_date}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="job-form-field job-form-full">
          <label>Key Skills</label>
          <input
            type="text"
            name="key_skills"
            placeholder="Python, Django, React..."
            value={formData.key_skills}
            onChange={handleChange}
          />
        </div>

        <div className="job-form-field job-form-full">
          <label>Job Description</label>
          <textarea
            name="description"
            rows="5"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="job-form-field job-form-full">
          <label>Job Locations *</label>

          <div className="job-location-options">
            {locations.filter((item) =>
              item.is_active ||
              formData.location_ids.includes(Number(item.id))
            ).map((item) => (
              <label key={item.id}>
                <input
                  type="checkbox"
                  value={item.id}
                  checked={formData.location_ids.includes(Number(item.id))}
                  onChange={handleLocationChange}
                />
                {item.name}, {item.state}
              </label>
            ))}
          </div>

          {locations.length === 0 && (
            <p>No locations available. Add a location first.</p>
          )}
        </div>

        <div className="job-form-checkboxes">

          <label>
            <input
              type="checkbox"
              name="salary_hidden"
              checked={formData.salary_hidden}
              onChange={handleChange}
            />
            Hide salary from public
          </label>

          <label>
            <input
              type="checkbox"
              name="login_required"
              checked={formData.login_required}
              onChange={handleChange}
            />
            Login required to apply
          </label>

          <label>
            <input
              type="checkbox"
              name="client_name_hidden"
              checked={formData.client_name_hidden}
              onChange={handleChange}
            />
            Hide client company name
          </label>

        </div>

        {formData.client_name_hidden && (
          <div className="job-form-field">
            <label>Display Company As</label>
            <input
              type="text"
              name="client_shown_as"
              value={formData.client_shown_as}
              onChange={handleChange}
              placeholder="Example: Leading IT Company"
            />
          </div>
        )}

        <div className="job-form-actions">

          <button
            type="button"
            className="job-cancel-button"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="job-save-button"
            disabled={loading}
          >
            {loading
              ? 'Saving...'
              : currentJobId
                ? 'Update Job Details'
                : 'Save Job Details'}
          </button>

        </div>

      </form>

      {/* APPLICATION FORM ASSIGNMENT */}

      {currentJobId && (

        <div className="job-form-assignment">

          <div className="job-form-heading">
            <h2>Application Form</h2>
            <p>
              Assign a saved application form to this job posting.
            </p>
          </div>

          {formError && (
            <div className="job-form-error">
              {formError}
            </div>
          )}

          {assignedForm ? (

            <div className="assigned-form-card">

              <div>
                <h3>
                  <i className="bi bi-file-earmark-check"></i>
                  {assignedForm.name}
                </h3>

                <p>
                  {assignedFields.filter(
                    field => !field.is_hidden
                  ).length} active questions assigned to this job.
                </p>
              </div>

              <button
                type="button"
                className="job-cancel-button"
                onClick={handleRemoveForm}
                disabled={assigning}
              >
                {assigning ? 'Removing...' : 'Remove Form'}
              </button>

              <div className="assigned-form-questions">
                <h4>Assigned Questions</h4>

                {assignedFields.filter(
                  field => !field.is_hidden
                ).map((field, index) => (
                  <div key={field.id}>
                    <strong>
                      {index + 1}. {field.label}
                    </strong>

                    <span>
                      {field.is_required ? 'Required' : 'Optional'}
                    </span>
                  </div>
                ))}

                {assignedFields.filter(
                  field => !field.is_hidden
                ).length === 0 && (
                  <p>No active questions in this form.</p>
                )}
              </div>

            </div>

          ) : (

            <div className="job-form-select-section">

              {loadingForms ? (
                <p>Loading saved forms...</p>
              ) : savedForms.length === 0 ? (
                <p>
                  No saved forms available. Create a form in Forms first.
                </p>
              ) : (
                <>
                  <div className="job-form-field">
                    <label>Select Application Form</label>

                    <select
                      value={selectedSavedForm}
                      onChange={(e) =>
                        setSelectedSavedForm(e.target.value)
                      }
                    >
                      <option value="">Choose a saved form</option>

                      {savedForms.map((form) => (
                        <option key={form.id} value={form.id}>
                          {form.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className="job-save-button"
                    onClick={handleAssignForm}
                    disabled={!selectedSavedForm || assigning}
                  >
                    {assigning ? 'Assigning...' : 'Assign Form'}
                  </button>
                </>
              )}

            </div>

          )}

          <div className="job-form-actions">
            <button
              type="button"
              className="job-save-button"
              onClick={handleFinish}
              disabled={assigning}
            >
              Finish
            </button>
          </div>

        </div>

      )}

    </div>
  )
}

export default JobForm
