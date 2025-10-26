import React, { useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken, getUserId } from '@/utils/token';
import Swal from 'sweetalert2';

const AddProductForm = ({ title }) => {
  const [formData, setFormData] = useState({
    cropname: '',
    totalkg: '',
    priceperkg: '',
    gradinglevel: '',
    description: '',
  });

  const [mainImage, setMainImage] = useState(null);
  const [otherImages, setOtherImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleMainImageChange = (e) => {
    setMainImage(e.target.files[0]);
  };

  const handleOtherImagesChange = (e) => {
    const files = Array.from(e.target.files);
    setOtherImages(files);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = getToken();
      const userId = getUserId();

      // --- 1) Send mainImage to AI model to get ONLY prediction.class ---
      let gradinglevel = '';
      if (mainImage) {
        const aiFormData = new FormData();
        // IMPORTANT: backend expects the key to be "image"
        aiFormData.append('image', mainImage);

        const aiRes = await axios.post(
          'http://127.0.0.1:5000/predict-health',
          aiFormData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );

        // We ONLY use prediction.class (e.g., "Healthy" | "Intermediate" | "Rotten")
        gradinglevel = aiRes?.data?.prediction?.class || '';
      }

      // --- 2) Create the crop including AI-derived gradinglevel ---
      const payload = new FormData();
      payload.append('userid', userId);
      payload.append('cropname', formData.cropname);
      payload.append('totalkg', formData.totalkg);
      payload.append('priceperkg', formData.priceperkg);
      payload.append('gradinglevel', gradinglevel); // only prediction.class goes through
      payload.append('description', formData.description);

      if (mainImage) payload.append('images', mainImage);
      otherImages.forEach((file) => payload.append('images', file));

      await axios.post(`${BASE_URL}/crops`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      Swal.fire({
        icon: 'success',
        title: 'Crop added!',
        text: gradinglevel
          ? `Auto grade: ${gradinglevel}`
          : 'Your crop was added successfully!',
        timer: 2000,
        showConfirmButton: false,
      });

      setFormData({
        cropname: '',
        totalkg: '',
        priceperkg: '',
        gradinglevel: '',
        description: '',
      });
      setMainImage(null);
      setOtherImages([]);
    } catch (err) {
      console.error('Crop submission failed:', err?.response?.data || err);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: err?.response?.data?.message || 'Failed to add crop.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data">
      <div className="mb-3">
        <label className="form-label">Crop Name</label>
        <input
          type="text"
          className="form-control"
          name="cropname"
          value={formData.cropname}
          onChange={handleChange}
          required
        />
      </div>
      <div className="mb-3">
        <label className="form-label">Total KG</label>
        <input
          type="number"
          className="form-control"
          name="totalkg"
          value={formData.totalkg}
          onChange={handleChange}
          required
        />
      </div>
      <div className="mb-3">
        <label className="form-label">Price Per KG</label>
        <input
          type="number"
          className="form-control"
          name="priceperkg"
          value={formData.priceperkg}
          onChange={handleChange}
          required
        />
      </div>
      {/* gradinglevel is auto-filled from AI; input omitted on purpose */}
      <div className="mb-3">
        <label className="form-label">Description</label>
        <textarea
          className="form-control"
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>
      <div className="mb-3">
        <label className="form-label">Main Image</label>
        <input
          type="file"
          className="form-control"
          accept="image/*"
          onChange={handleMainImageChange}
          required
        />
        {mainImage && (
          <div className="mt-2">
            <img
              src={URL.createObjectURL(mainImage)}
              alt="Main"
              style={{
                width: '100px',
                height: '100px',
                objectFit: 'cover',
                borderRadius: '5px',
              }}
            />
          </div>
        )}
      </div>
      <div className="mb-3">
        <label className="form-label">Other Images</label>
        <input
          type="file"
          className="form-control"
          accept="image/*"
          multiple
          onChange={handleOtherImagesChange}
        />
        <div className="mt-2 d-flex gap-2 flex-wrap">
          {otherImages.map((img, idx) => (
            <img
              key={idx}
              src={URL.createObjectURL(img)}
              alt={`Other ${idx}`}
              style={{
                width: '70px',
                height: '70px',
                objectFit: 'cover',
                borderRadius: '5px',
                border: '1px solid #ccc',
              }}
            />
          ))}
        </div>
      </div>
      <div className="d-flex justify-content-end">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Crop'}
        </button>
      </div>
    </form>
  );
};

export default AddProductForm;
