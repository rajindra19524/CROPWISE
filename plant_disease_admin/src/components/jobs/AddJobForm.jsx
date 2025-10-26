import React, { useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken } from '@/utils/token';
import Swal from 'sweetalert2';

const DATASET_OPTIONS = {
  Gender: ['Male', 'Female'], // dataset only has Male/Female
  Education_Level: ['A-Level', 'Degree', 'Diploma', 'O-Level', 'Secondary'],
  Preferred_Task: ['Weeding', 'Harvesting', 'Machinery', 'Field Work', 'Supervision'],
  Language: ['Sinhala', 'English', 'Tamil'],
  Region: [
    'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
    'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
    'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
    'Matale', 'Matara', 'Moneragala', 'Mullaitivu', 'Nuwara Eliya',
    'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya'
  ],
  Physical_Fitness: ['Moderate', 'Good', 'Excellent', 'Fit'],
  Certification: ['None', 'Agri Diploma', 'Tractor License', 'Management'],
  Availability: ['Full-time', 'Seasonal', 'Part-time'],
  Transport_Access: ['Yes', 'No'],
  Digital_Literacy: ['Beginner', 'Low', 'Intermediate', 'Advanced'],
};

const MIN_EXPERIENCE = 0;
const MAX_EXPERIENCE = 38;

const AddJobForm = ({ title = 'Create Job' }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',

    Gender: '',
    Education_Level: '',
    Years_of_Experience: '',
    Preferred_Task: '',
    Language: '',
    Region: '',
    Physical_Fitness: '',
    Certification: '',
    Availability: '',
    Transport_Access: '',
    Digital_Literacy: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'Years_of_Experience') {
      // allow empty, else clamp to dataset range and cast to number
      const v = value === '' ? '' : Math.max(MIN_EXPERIENCE, Math.min(MAX_EXPERIENCE, Number(value)));
      setFormData((prev) => ({ ...prev, [name]: v }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = getToken();

      // If experience is '', send null or omit; choose one based on backend expectations
      const payload = {
        ...formData,
        Years_of_Experience:
          formData.Years_of_Experience === '' ? null : Number(formData.Years_of_Experience),
      };

      await axios.post(`${BASE_URL}/jobs`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      Swal.fire({
        icon: 'success',
        title: 'Job created!',
        text: 'Your job was posted successfully.',
        timer: 2000,
        showConfirmButton: false,
      });

      setFormData({
        title: '',
        description: '',
        Gender: '',
        Education_Level: '',
        Years_of_Experience: '',
        Preferred_Task: '',
        Language: '',
        Region: '',
        Physical_Fitness: '',
        Certification: '',
        Availability: '',
        Transport_Access: '',
        Digital_Literacy: '',
      });
    } catch (err) {
      console.error('Job creation failed:', err?.response?.data || err);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: err?.response?.data?.message || 'Failed to create job.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderSelect = (label, name, options, placeholder = 'Any') => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <select
        className="form-select"
        name={name}
        value={formData[name]}
        onChange={handleChange}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <form onSubmit={handleSubmit}>
      <h5 className="mb-3">{title}</h5>

      <div className="mb-3">
        <label className="form-label">Job Title</label>
        <input
          type="text"
          className="form-control"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g., Farm Weeding Assistant"
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Description</label>
        <textarea
          className="form-control"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Brief description of the job..."
          required
        />
      </div>

      {/* Requirements */}
      <div className="row">
        <div className="mb-3 col-md-6">
          {renderSelect('Gender', 'Gender', DATASET_OPTIONS.Gender)}
        </div>
        <div className="mb-3 col-md-6">
          {renderSelect('Education Level', 'Education_Level', DATASET_OPTIONS.Education_Level)}
        </div>
      </div>

      <div className="row">
        <div className="mb-3 col-md-6">
          <label className="form-label">Years of Experience</label>
          <input
            type="number"
            min={MIN_EXPERIENCE}
            max={MAX_EXPERIENCE}
            className="form-control"
            name="Years_of_Experience"
            value={formData.Years_of_Experience}
            onChange={handleChange}
            placeholder={`e.g., 4 (Allowed ${MIN_EXPERIENCE}-${MAX_EXPERIENCE})`}
          />
        </div>
        <div className="mb-3 col-md-6">
          {renderSelect('Preferred Task', 'Preferred_Task', DATASET_OPTIONS.Preferred_Task, 'Select')}
        </div>
      </div>

      <div className="row">
        <div className="mb-3 col-md-6">
          {renderSelect('Language', 'Language', DATASET_OPTIONS.Language)}
        </div>
        <div className="mb-3 col-md-6">
          {renderSelect('Region', 'Region', DATASET_OPTIONS.Region, 'Select')}
        </div>
      </div>

      <div className="row">
        <div className="mb-3 col-md-6">
          {renderSelect('Physical Fitness', 'Physical_Fitness', DATASET_OPTIONS.Physical_Fitness)}
        </div>
        <div className="mb-3 col-md-6">
          {renderSelect('Certification', 'Certification', DATASET_OPTIONS.Certification, 'Select')}
        </div>
      </div>

      <div className="row">
        <div className="mb-3 col-md-6">
          {renderSelect('Availability', 'Availability', DATASET_OPTIONS.Availability, 'Select')}
        </div>
        <div className="mb-3 col-md-6">
          {renderSelect('Transport Access', 'Transport_Access', DATASET_OPTIONS.Transport_Access, 'Select')}
        </div>
      </div>

      <div className="mb-3">
        {renderSelect('Digital Literacy', 'Digital_Literacy', DATASET_OPTIONS.Digital_Literacy, 'Select')}
      </div>

      <div className="d-flex justify-content-end">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Job'}
        </button>
      </div>
    </form>
  );
};

export default AddJobForm;
