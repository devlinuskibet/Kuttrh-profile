import React, { useState } from 'react';

const EDUCATION_LEVELS = [
  { id: 1, name: 'High School' },
  { id: 2, name: 'Bachelor' },
  { id: 3, name: 'Master' },
];

const initialState = {
  education_level_id: '',
  institution_name: '',
  field_of_study: '',
  start_date: '',
  end_date: '',
  is_current: false,
  grade: '',
  description: '',
  is_optional: false,
};

function validate(values) {
  const errors = {};
  // education_level_id: required|exists:education_levels,id
  if (!values.education_level_id) {
    errors.education_level_id = 'Education level is required.';
  } else if (!EDUCATION_LEVELS.some(l => String(l.id) === String(values.education_level_id))) {
    errors.education_level_id = 'Selected education level does not exist.';
  }
  // institution_name: required|string|max:255
  if (!values.institution_name) {
    errors.institution_name = 'Institution name is required.';
  } else if (typeof values.institution_name !== 'string' || values.institution_name.length > 255) {
    errors.institution_name = 'Institution name must be less than 255 characters.';
  }
  // field_of_study: required|string|max:255
  if (!values.field_of_study) {
    errors.field_of_study = 'Field of study is required.';
  } else if (typeof values.field_of_study !== 'string' || values.field_of_study.length > 255) {
    errors.field_of_study = 'Field of study must be less than 255 characters.';
  }
  // start_date: required|date
  if (!values.start_date) {
    errors.start_date = 'Start date is required.';
  } else if (isNaN(Date.parse(values.start_date))) {
    errors.start_date = 'Start date must be a valid date.';
  }
  // end_date: nullable|date|after_or_equal:start_date
  if (values.end_date) {
    if (isNaN(Date.parse(values.end_date))) {
      errors.end_date = 'End date must be a valid date.';
    } else if (values.start_date && new Date(values.end_date) < new Date(values.start_date)) {
      errors.end_date = 'End date must be after or equal to start date.';
    }
  }
  // is_current: boolean
  if (typeof values.is_current !== 'boolean') {
    errors.is_current = 'Is Current must be a boolean.';
  }
  // grade: nullable|string|max:50
  if (values.grade && (typeof values.grade !== 'string' || values.grade.length > 50)) {
    errors.grade = 'Grade must be less than 50 characters.';
  }
  // description: nullable|string
  if (values.description && typeof values.description !== 'string') {
    errors.description = 'Description must be a string.';
  }
  // is_optional: boolean
  if (typeof values.is_optional !== 'boolean') {
    errors.is_optional = 'Is Optional must be a boolean.';
  }
  return errors;
}

function App() {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverResponse, setServerResponse] = useState(null);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setValues(v => ({
      ...v,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'is_current' && checked ? { end_date: '' } : {}),
    }));
  }

  function handleBlur(e) {
    setErrors(validate({ ...values, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setSubmitting(true);
    setServerResponse(null);
    try {
      const res = await fetch('/mock-education.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      setServerResponse(data);
      if (data.success) {
        setValues(initialState);
      }
    } catch (err) {
      setServerResponse({ success: false, message: 'Network error.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <form className="bg-white shadow-md rounded px-8 pt-6 pb-8 w-full max-w-lg" onSubmit={handleSubmit}>
        <h2 className="text-2xl font-bold mb-6">Education Form</h2>
        {/* Education Level */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="education_level_id">Education Level<span className="text-red-500">*</span></label>
          <select
            id="education_level_id"
            name="education_level_id"
            value={values.education_level_id}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.education_level_id ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">Select...</option>
            {EDUCATION_LEVELS.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          {errors.education_level_id && <p className="text-red-500 text-xs mt-1">{errors.education_level_id}</p>}
        </div>
        {/* Institution Name */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="institution_name">Institution Name<span className="text-red-500">*</span></label>
          <input
            type="text"
            id="institution_name"
            name="institution_name"
            value={values.institution_name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.institution_name ? 'border-red-500' : 'border-gray-300'}`}
            maxLength={255}
          />
          {errors.institution_name && <p className="text-red-500 text-xs mt-1">{errors.institution_name}</p>}
        </div>
        {/* Field of Study */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="field_of_study">Field of Study<span className="text-red-500">*</span></label>
          <input
            type="text"
            id="field_of_study"
            name="field_of_study"
            value={values.field_of_study}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.field_of_study ? 'border-red-500' : 'border-gray-300'}`}
            maxLength={255}
          />
          {errors.field_of_study && <p className="text-red-500 text-xs mt-1">{errors.field_of_study}</p>}
        </div>
        {/* Start Date */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="start_date">Start Date<span className="text-red-500">*</span></label>
          <input
            type="date"
            id="start_date"
            name="start_date"
            value={values.start_date}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.start_date ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date}</p>}
        </div>
        {/* End Date */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="end_date">End Date</label>
          <input
            type="date"
            id="end_date"
            name="end_date"
            value={values.end_date}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.end_date ? 'border-red-500' : 'border-gray-300'}`}
            disabled={values.is_current}
          />
          {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date}</p>}
        </div>
        {/* Is Current */}
        <div className="mb-4 flex items-center">
          <input
            type="checkbox"
            id="is_current"
            name="is_current"
            checked={values.is_current}
            onChange={handleChange}
            onBlur={handleBlur}
            className="mr-2"
          />
          <label htmlFor="is_current" className="text-gray-700">Is Current</label>
        </div>
        {/* Grade */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="grade">Grade</label>
          <input
            type="text"
            id="grade"
            name="grade"
            value={values.grade}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.grade ? 'border-red-500' : 'border-gray-300'}`}
            maxLength={50}
          />
          {errors.grade && <p className="text-red-500 text-xs mt-1">{errors.grade}</p>}
        </div>
        {/* Description */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1" htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={values.description}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`block w-full border rounded px-3 py-2 focus:outline-none ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
            rows={3}
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
        </div>
        {/* Is Optional */}
        <div className="mb-6 flex items-center">
          <input
            type="checkbox"
            id="is_optional"
            name="is_optional"
            checked={values.is_optional}
            onChange={handleChange}
            onBlur={handleBlur}
            className="mr-2"
          />
          <label htmlFor="is_optional" className="text-gray-700">Is Optional</label>
        </div>
        {/* Submit Button */}
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit'}
        </button>
        {/* Server Response */}
        {serverResponse && (
          <div className={`mt-4 p-3 rounded ${serverResponse.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {serverResponse.success ? serverResponse.message : (
              <>
                <div className="font-bold mb-1">Submission failed:</div>
                <ul className="list-disc pl-5">
                  {serverResponse.errors && Object.entries(serverResponse.errors).map(([field, msg]) => (
                    <li key={field}><span className="font-semibold">{field}:</span> {msg}</li>
                  ))}
                  {!serverResponse.errors && <li>{serverResponse.message}</li>}
                </ul>
              </>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

export default App;
