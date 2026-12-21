
import { useEffect, useState } from 'react'
import api from '../../services/api'
import './FormsManagement.css'

function FormsManagement() {
  const [showFormBuilder, setShowFormBuilder] = useState(false)

  const [formName, setFormName] = useState('')
  const [fields, setFields] = useState([])

  const [forms, setForms] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // View form states
  const [selectedForm, setSelectedForm] = useState(null)
  const [formFields, setFormFields] = useState([])
  const [loadingFields, setLoadingFields] = useState(false)

  // Edit form states
  const [editingForm, setEditingForm] = useState(null)
  const [originalFieldIds, setOriginalFieldIds] = useState([])

  const fieldTypes = [
    { value: 'SHORT_ANSWER', label: 'Short Answer' },
    { value: 'PARAGRAPH', label: 'Paragraph' },
    { value: 'NUMBER', label: 'Number' },
    { value: 'MULTIPLE_CHOICE', label: 'Multiple Choice' },
    { value: 'CHECKBOXES', label: 'Checkboxes' },
    { value: 'DROPDOWN', label: 'Dropdown' },
    { value: 'DATE', label: 'Date' },
    { value: 'FILE', label: 'File Upload' }
  ]

  const choiceTypes = [
    'MULTIPLE_CHOICE',
    'CHECKBOXES',
    'DROPDOWN'
  ]

  // Fetch saved forms
  async function fetchForms() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/forms/saved/')

      setForms(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )

    } catch (error) {
      console.error('Fetch forms error:', error.response?.data || error)

      setError(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Unable to load forms.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchForms()
  }, [])

  // Reset form builder
  function resetFormBuilder() {
    setFormName('')
    setFields([])
    setEditingForm(null)
    setOriginalFieldIds([])
    setSelectedForm(null)
    setFormFields([])
    setShowFormBuilder(false)
    setError('')
  }

  // View form details
  async function handleViewForm(form) {
    try {
      setSelectedForm(form)
      setLoadingFields(true)
      setFormFields([])
      setError('')

      const response = await api.get(
        `/forms/${form.id}/fields/`
      )

      setFormFields(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )

    } catch (error) {
      console.error('View form error:', error.response?.data || error)

      setError(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Unable to load form fields.'
      )
    } finally {
      setLoadingFields(false)
    }
  }

  // Edit existing form
  async function handleEditForm(form) {
    try {
      setError('')
      setLoadingFields(true)

      const response = await api.get(
        `/forms/${form.id}/fields/`
      )

      const responseFields = Array.isArray(response.data)
        ? response.data
        : response.data.results || []

      const activeFields = responseFields.filter(
        field => !field.is_hidden
      )

      const formattedFields = activeFields.map(field => ({
        id: field.id,
        serverId: field.id,
        label: field.label,
        field_type: field.field_type,
        is_required: field.is_required,
        options: field.options || []
      }))

      setEditingForm(form)

      setOriginalFieldIds(
        activeFields.map(field => field.id)
      )

      setFormName(form.name)
      setFields(formattedFields)

      setSelectedForm(null)
      setShowFormBuilder(true)

    } catch (error) {
      console.error('Edit form error:', error.response?.data || error)

      setError(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Unable to load form for editing.'
      )
    } finally {
      setLoadingFields(false)
    }
  }

  // Add new field
  function addField() {
    setFields(previousFields => [
      ...previousFields,
      {
        id: Date.now(),
        serverId: null,
        label: '',
        field_type: 'SHORT_ANSWER',
        is_required: false,
        options: ['']
      }
    ])
  }

  // Update field
  function updateField(id, key, value) {
    setFields(previousFields =>
      previousFields.map(field =>
        field.id === id
          ? { ...field, [key]: value }
          : field
      )
    )
  }

  // Remove field
  function removeField(id) {
    setFields(previousFields =>
      previousFields.filter(field => field.id !== id)
    )
  }

  // Add option
  function addOption(id) {
    setFields(previousFields =>
      previousFields.map(field =>
        field.id === id
          ? {
              ...field,
              options: [...field.options, '']
            }
          : field
      )
    )
  }

  // Update option
  function updateOption(id, index, value) {
    setFields(previousFields =>
      previousFields.map(field =>
        field.id === id
          ? {
              ...field,
              options: field.options.map((option, i) =>
                i === index ? value : option
              )
            }
          : field
      )
    )
  }

  // Remove option
  function removeOption(id, index) {
    setFields(previousFields =>
      previousFields.map(field =>
        field.id === id
          ? {
              ...field,
              options: field.options.filter(
                (_, i) => i !== index
              )
            }
          : field
      )
    )
  }

  // Cancel builder
  function handleCancel() {
    resetFormBuilder()
  }

  // Create or update form
  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')

    if (!formName.trim()) {
      setError('Please enter a form name.')
      return
    }

    if (fields.length === 0) {
      setError('Please add at least one field.')
      return
    }

    for (const field of fields) {
      if (!field.label.trim()) {
        setError('Please enter a label for every field.')
        return
      }

      if (
        choiceTypes.includes(field.field_type) &&
        (
          field.options.length === 0 ||
          field.options.some(option => !option.trim())
        )
      ) {
        setError('Please complete or remove empty options.')
        return
      }
    }

    try {
      setSaving(true)

      let formId

      // Step 1: Create or update form
      if (editingForm) {
        formId = editingForm.id

        await api.patch(`/forms/${formId}/`, {
          name: formName.trim()
        })

      } else {
        const formResponse = await api.post('/forms/', {
          form_type: 'SAVED',
          name: formName.trim()
        })

        formId = formResponse.data.id

        if (!formId) {
          throw new Error('Form ID was not returned by the server.')
        }
      }

      // Step 2: Create or update fields
      for (let index = 0; index < fields.length; index++) {
        const field = fields[index]

        const fieldData = {
          label: field.label.trim(),
          field_type: field.field_type,
          options: choiceTypes.includes(field.field_type)
            ? field.options.map(option => option.trim())
            : null,
          is_required: field.is_required,
          sort_order: index,
          applies_to: 'ALL',
          is_hidden: false
        }

        if (field.serverId) {
          await api.patch(
            `/forms/${formId}/fields/${field.serverId}/`,
            fieldData
          )
        } else {
          await api.post(
            `/forms/${formId}/fields/`,
            fieldData
          )
        }
      }

      // Step 3: Hide removed fields
      if (editingForm) {
        const currentFieldIds = fields
          .filter(field => field.serverId)
          .map(field => field.serverId)

        const removedFieldIds = originalFieldIds.filter(
          id => !currentFieldIds.includes(id)
        )

        for (const fieldId of removedFieldIds) {
          await api.patch(
            `/forms/${formId}/fields/${fieldId}/archive/`
          )
        }
      }

      // Step 4: Reset builder
      setFormName('')
      setFields([])
      setEditingForm(null)
      setOriginalFieldIds([])
      setSelectedForm(null)
      setFormFields([])
      setError('')
      setShowFormBuilder(false)

      // Step 5: Refresh forms
      await fetchForms()

      alert(
        editingForm
          ? 'Form updated successfully!'
          : 'Form created successfully!'
      )

    } catch (error) {
      console.error(
        'Form save error:',
        error.response?.data || error
      )

      const responseData = error.response?.data

      let errorMessage = 'Unable to save the form. Please try again.'

      if (responseData?.error) {
        errorMessage = responseData.error
      } else if (responseData?.message) {
        errorMessage = responseData.message
      } else if (responseData && typeof responseData === 'object') {
        errorMessage = Object.entries(responseData)
          .map(([key, value]) => {
            const message = Array.isArray(value)
              ? value.join(', ')
              : typeof value === 'object'
                ? JSON.stringify(value)
                : String(value)

            return `${key}: ${message}`
          })
          .join(' | ')
      } else if (error.message) {
        errorMessage = error.message
      }

      setError(errorMessage)

    } finally {
      setSaving(false)
    }
  }

  // Delete complete saved form
  async function handleDelete(formId) {
    const confirmDelete = window.confirm(
      'Are you sure you want to permanently delete this form? This action cannot be undone.'
    )

    if (!confirmDelete) return

    try {
      await api.delete(`/forms/${formId}/`)

      alert('Form deleted successfully.')

      await fetchForms()

    } catch (error) {
      console.error(
        'Delete form error:',
        error.response?.data || error
      )

      alert(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Unable to delete form.'
      )
    }
  }

  // Close form details
  function handleCloseView() {
    setSelectedForm(null)
    setFormFields([])
    setError('')
  }

  return (
    <div className="forms-management">

      {/* VIEW FORM DETAILS */}

      {selectedForm ? (

        <div className="form-builder">

          <div className="form-builder-heading">
            <div>
              <h1>{selectedForm.name}</h1>
              <p>View the questions and settings in this form.</p>
            </div>

            <button
              type="button"
              className="forms-back-button"
              onClick={handleCloseView}
            >
              Back to Forms
            </button>
          </div>

          {error && (
            <div className="forms-error">
              {error}
            </div>
          )}

          {loadingFields ? (
            <div className="forms-management-empty">
              Loading form fields...
            </div>
          ) : formFields.filter(field => !field.is_hidden).length === 0 ? (
            <div className="forms-management-empty">
              <i className="bi bi-ui-checks"></i>
              <h2>No fields found</h2>
              <p>This form does not contain any questions.</p>
            </div>
          ) : (
            <div className="form-builder-card">

              <h2>Form Questions</h2>

              {formFields
                .filter(field => !field.is_hidden)
                .map((field, index) => (

                  <div className="form-field-card" key={field.id}>

                    <div className="form-field-top">
                      <h3>Field {index + 1}</h3>

                      {field.is_required ? (
                        <span className="form-required-label">
                          Required
                        </span>
                      ) : (
                        <span className="form-optional-label">
                          Optional
                        </span>
                      )}
                    </div>

                    <h4>{field.label}</h4>

                    <p>
                      Field Type:{' '}
                      {fieldTypes.find(
                        type => type.value === field.field_type
                      )?.label || field.field_type}
                    </p>

                    {field.help_text && (
                      <p>{field.help_text}</p>
                    )}

                    {choiceTypes.includes(field.field_type) &&
                      field.options?.length > 0 && (
                        <div className="form-view-options">
                          <strong>Options:</strong>

                          <ul>
                            {field.options.map((option, i) => (
                              <li key={i}>{option}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                  </div>
                ))}

            </div>
          )}

        </div>

      ) : !showFormBuilder ? (

        /* SAVED FORMS LIST */

        <>
          <div className="forms-management-heading">
            <div>
              <h1>Forms</h1>
              <p>Create and manage application forms for job postings.</p>
            </div>

            <button
              type="button"
              className="forms-create-button"
              onClick={() => {
                setError('')
                setFormName('')
                setFields([])
                setEditingForm(null)
                setOriginalFieldIds([])
                setShowFormBuilder(true)
              }}
            >
              + Create Form
            </button>
          </div>

          {error && (
            <div className="forms-error">
              {error}
            </div>
          )}

          {loading ? (
            <div className="forms-management-empty">
              Loading forms...
            </div>
          ) : forms.length === 0 ? (
            <div className="forms-management-empty">
              <i className="bi bi-ui-checks-grid"></i>
              <h2>No forms available</h2>
              <p>Create your first application form to get started.</p>
            </div>
          ) : (
            <div className="forms-list">

              {forms.map(form => (

                <div className="saved-form-card" key={form.id}>

                  <div className="saved-form-info">
                    <i className="bi bi-file-earmark-text"></i>

                    <div>
                      <h3>{form.name}</h3>
                      <p>
                        Created on:{' '}
                        {form.created_at
                          ? new Date(form.created_at).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="saved-form-actions">

                    <button
                      type="button"
                      className="forms-view-button"
                      onClick={() => handleEditForm(form)}
                    >
                      <i className="bi bi-pencil"></i>
                      Edit
                    </button>

                    <button
                      type="button"
                      className="forms-view-button"
                      onClick={() => handleViewForm(form)}
                    >
                      <i className="bi bi-eye"></i>
                      View
                    </button>

                    <button
                      type="button"
                      className="form-remove-field"
                      onClick={() => handleDelete(form.id)}
                    >
                      <i className="bi bi-trash"></i>
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}
        </>

      ) : (

        /* CREATE / EDIT FORM BUILDER */

        <div className="form-builder">

          <div className="form-builder-heading">
            <div>
              <h1>
                {editingForm
                  ? 'Edit Application Form'
                  : 'Create Application Form'}
              </h1>

              <p>
                Enter form details and add the questions applicants must answer.
              </p>
            </div>

            <button
              type="button"
              className="forms-back-button"
              onClick={handleCancel}
              disabled={saving}
            >
              Back
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-builder-card">

              <h2>Form Details</h2>

              <div className="form-builder-group">
                <label>Form Name *</label>

                <input
                  type="text"
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="Example: Software Developer Application Form"
                  required
                />
              </div>

            </div>

            <div className="form-builder-card">

              <div className="form-fields-heading">
                <div>
                  <h2>Form Fields</h2>
                  <p>Add questions that applicants need to answer.</p>
                </div>

                <button
                  type="button"
                  className="forms-add-field-button"
                  onClick={addField}
                >
                  + Add Field
                </button>
              </div>

              {fields.length === 0 && (
                <div className="form-fields-empty">
                  No fields added yet. Click Add Field to begin.
                </div>
              )}

              {fields.map((field, index) => (

                <div className="form-field-card" key={field.id}>

                  <div className="form-field-top">
                    <h3>Field {index + 1}</h3>

                    <button
                      type="button"
                      className="form-remove-field"
                      onClick={() => removeField(field.id)}
                    >
                      <i className="bi bi-trash"></i>
                      Remove
                    </button>
                  </div>

                  <div className="form-builder-group">
                    <label>Question / Field Label *</label>

                    <input
                      type="text"
                      value={field.label}
                      onChange={e =>
                        updateField(field.id, 'label', e.target.value)
                      }
                      placeholder="Example: What is your highest qualification?"
                      required
                    />
                  </div>

                  <div className="form-builder-group">
                    <label>Field Type</label>

                    <select
                      value={field.field_type}
                      onChange={e =>
                        updateField(field.id, 'field_type', e.target.value)
                      }
                    >
                      {fieldTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {choiceTypes.includes(field.field_type) && (
                    <div className="form-options-section">

                      <label>Options</label>

                      {field.options.map((option, optionIndex) => (

                        <div className="form-option-row" key={optionIndex}>

                          <input
                            type="text"
                            value={option}
                            onChange={e =>
                              updateOption(field.id, optionIndex, e.target.value)
                            }
                            placeholder={`Option ${optionIndex + 1}`}
                          />

                          <button
                            type="button"
                            onClick={() => removeOption(field.id, optionIndex)}
                            disabled={field.options.length === 1}
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>

                        </div>

                      ))}

                      <button
                        type="button"
                        className="form-add-option"
                        onClick={() => addOption(field.id)}
                      >
                        + Add Option
                      </button>

                    </div>
                  )}

                  <label className="form-required-checkbox">
                    <input
                      type="checkbox"
                      checked={field.is_required}
                      onChange={e =>
                        updateField(field.id, 'is_required', e.target.checked)
                      }
                    />
                    Required field
                  </label>

                </div>

              ))}

            </div>

            {error && (
              <div className="forms-error">
                {error}
              </div>
            )}

            <div className="form-builder-actions">

              <button
                type="button"
                className="forms-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="forms-save-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingForm
                    ? 'Update Form'
                    : 'Save Form'}
              </button>

            </div>

          </form>

        </div>

      )}

    </div>
  )
}

export default FormsManagement
