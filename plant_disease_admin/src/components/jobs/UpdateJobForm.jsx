import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken } from '@/utils/token';
import Swal from 'sweetalert2';
import { useParams, useNavigate } from 'react-router-dom';

// ===== dataset-driven options (from job_recommendation_dataset.csv) =====
const DATASET_OPTIONS = {
  Gender: ['Male', 'Female'],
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

// numeric range from dataset
const MIN_EXPERIENCE = 0;
const MAX_EXPERIENCE = 38;

// ===== helper: normalize any legacy/old values to dataset buckets =====
const normalizeToDataset = (job) => {
  const out = { ...job };

  // Gender: restrict to dataset (Male/Female)
  if (!DATASET_OPTIONS.Gender.includes(out.Gender)) {
    out.Gender = '';
  }

  // Education level mappings
  const eduMap = {
    'O/L': 'High School',
    'A/L': 'High School',
    'Postgraduate': 'Degree',
    'High School': 'High School',
    'Diploma': 'Diploma',
    'Degree': 'Degree',
  };
  out.Education_Level = eduMap[out.Education_Level] || (DATASET_OPTIONS.Education_Level.includes(out.Education_Level) ? out.Education_Level : '');

  // Experience clamp and ensure number/empty
  if (out.Years_of_Experience === '' || out.Years_of_Experience === null || out.Years_of_Experience === undefined) {
    out.Years_of_Experience = '';
  } else {
    const n = Number(out.Years_of_Experience);
    out.Years_of_Experience = Number.isFinite(n)
      ? Math.max(MIN_EXPERIENCE, Math.min(MAX_EXPERIENCE, n))
      : '';
  }

  // Preferred_Task: must be one of dataset
  if (!DATASET_OPTIONS.Preferred_Task.includes(out.Preferred_Task)) {
    out.Preferred_Task = '';
  }

  // Language
  if (!DATASET_OPTIONS.Language.includes(out.Language)) {
    out.Language = '';
  }

  // Region: map SL provinces to dataset’s 5 macro regions
  const regionMap = {
    'North': 'North',
    'South': 'South',
    'East': 'East',
    'West': 'West',
    'Western': 'West',
    'Central': 'Central',
    'North Central': 'North',
    'North Western': 'West',
    'Sabaragamuwa': 'South',
    'Uva': 'South',
  };
  out.Region = regionMap[out.Region] || (DATASET_OPTIONS.Region.includes(out.Region) ? out.Region : '');

  // Physical_Fitness
  const fitnessMap = {
    'Fit': 'Fit',
    'Average': 'Moderate',
    'Limited': 'Moderate',
    'Moderate': 'Moderate',
    'Good': 'Good',
    'Excellent': 'Excellent',
  };
  out.Physical_Fitness = fitnessMap[out.Physical_Fitness] || (DATASET_OPTIONS.Physical_Fitness.includes(out.Physical_Fitness) ? out.Physical_Fitness : '');

  // Certification
  if (!DATASET_OPTIONS.Certification.includes(out.Certification)) {
    out.Certification = '';
  }

  // Availability
  const availMap = {
    'Full-time': 'Full-time',
    'Seasonal': 'Seasonal',
    'Part-time': 'Part-time',
    'Contract': 'Part-time', // normalize contract to closest bucket
  };
  out.Availability = availMap[out.Availability] || (DATASET_OPTIONS.Availability.includes(out.Availability) ? out.Availability : '');

  // Transport_Access
  if (!DATASET_OPTIONS.Transport_Access.includes(out.Transport_Access)) {
    out.Transport_Access = '';
  }

  // Digital_Literacy
  const digiMap = {
    'Low': 'Low',
    'Medium': 'Intermediate',
    'High': 'Advanced',
    'Beginner': 'Beginner',
    'Intermediate': 'Intermediate',
    'Advanced': 'Advanced',
  };
  out.Digital_Literacy = digiMap[out.Digital_Literacy] || (DATASET_OPTIONS.Digital_Literacy.includes(out.Digital_Literacy) ? out.Digital_Literacy : '');

  return out;
};

const UpdateJobForm = ({ title = 'Update Job' }) => {
  const { id } = useParams();
  const navigate = useNavigate();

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

  useEffect(() => {
    fetchJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchJob = async () => {
    try {
      const token = getToken();
      const res = await axios.get(`${BASE_URL}/jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const job = res.data || {};
      const normalized = normalizeToDataset({
        title: job.title || '',
        description: job.description || '',

        Gender: job.Gender || '',
        Education_Level: job.Education_Level || '',
        Years_of_Experience: job.Years_of_Experience ?? '',
        Preferred_Task: job.Preferred_Task || '',
        Language: job.Language || '',
        Region: job.Region || '',
        Physical_Fitness: job.Physical_Fitness || '',
        Certification: job.Certification || '',
        Availability: job.Availability || '',
        Transport_Access: job.Transport_Access || '',
        Digital_Literacy: job.Digital_Literacy || '',
      });
      setFormData(normalized);
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to load job details.', 'error');
    }
  };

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

      const payload = {
        ...formData,
        Years_of_Experience:
          formData.Years_of_Experience === '' ? null : Number(formData.Years_of_Experience),
      };

      await axios.put(`${BASE_URL}/jobs/${id}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      Swal.fire({
        icon: 'success',
        title: 'Job updated!',
        timer: 1600,
        showConfirmButton: false,
      });

      navigate('/admin/job');
    } catch (err) {
      console.error('Job update failed:', err?.response?.data || err);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: err?.response?.data?.message || 'Failed to update job.',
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

      {/* Dataset-aligned fields */}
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
          {isSubmitting ? 'Saving...' : 'Update Job'}
        </button>
      </div>
    </form>
  );
};

export default UpdateJobForm;
