import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken, getUserId } from '@/utils/token';
import Swal from 'sweetalert2';
import { useParams, useNavigate } from 'react-router-dom';

const UpdateProductForm = ({ title }) => {
    const { id } = useParams(); // crop ID from URL
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        cropname: '',
        totalkg: '',
        priceperkg: '',
        gradinglevel: '',
        description: '',
    });

    const [mainImage, setMainImage] = useState(null); // new main image
    const [otherImages, setOtherImages] = useState([]); // new other images
    const [existingImages, setExistingImages] = useState([]); // current images (first is main)
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch current crop data on mount
    useEffect(() => {
        fetchCrop();
        // eslint-disable-next-line
    }, []);

    const fetchCrop = async () => {
        try {
            const token = getToken();
            const res = await axios.get(`${BASE_URL}/crops/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const crop = res.data;
            setFormData({
                cropname: crop.cropname,
                totalkg: crop.totalkg,
                priceperkg: crop.priceperkg,
                gradinglevel: crop.gradinglevel,
                description: crop.description,
            });
            setExistingImages(crop.images || []);
        } catch (err) {
            Swal.fire('Error', 'Failed to load crop details', 'error');
        }
    };

    const handleMainImageChange = (e) => {
        setMainImage(e.target.files[0]);
    };

    const handleOtherImagesChange = (e) => {
        const files = Array.from(e.target.files);
        setOtherImages(files);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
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

            let gradinglevel = formData.gradinglevel;

            // If main image is changed, re-grade via AI
            if (mainImage) {
                const aiFormData = new FormData();
                aiFormData.append('file', mainImage);

                const aiRes = await axios.post(
                    'http://127.0.0.1:5000/predict-grades',
                    aiFormData,
                    { headers: { 'Content-Type': 'multipart/form-data' } }
                );
                gradinglevel = aiRes.data.grade;
            }

            // Prepare payload as FormData
            const payload = new FormData();
            payload.append('userid', userId);
            payload.append('cropname', formData.cropname);
            payload.append('totalkg', formData.totalkg);
            payload.append('priceperkg', formData.priceperkg);
            payload.append('gradinglevel', gradinglevel);
            payload.append('description', formData.description);

            // If main image or other images are selected, send them (replace old images)
            if (mainImage) payload.append('images', mainImage);
            otherImages.forEach(file => payload.append('images', file));

            await axios.put(`${BASE_URL}/crops/${id}`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            });

            Swal.fire({
                icon: 'success',
                title: 'Crop updated!',
                timer: 1800,
                showConfirmButton: false,
            });

            navigate('/admin/products'); // or wherever your crop list is
        } catch (err) {
            console.error('Crop update failed:', err?.response?.data || err);
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: err?.response?.data?.message || 'Failed to update crop.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="mb-3">
                <label className="form-label">Crop Name</label>
                <input type="text" className="form-control" name="cropname" value={formData.cropname} onChange={handleChange} required />
            </div>
            <div className="mb-3">
                <label className="form-label">Total KG</label>
                <input type="number" className="form-control" name="totalkg" value={formData.totalkg} onChange={handleChange} required />
            </div>
            <div className="mb-3">
                <label className="form-label">Price Per KG</label>
                <input type="number" className="form-control" name="priceperkg" value={formData.priceperkg} onChange={handleChange} required />
            </div>
            {/* Grading Level is auto-updated if mainImage is changed */}
            <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" name="description" value={formData.description} onChange={handleChange} required />
            </div>
            <div className="mb-3">
                <label className="form-label">Existing Images</label>
                <div className="d-flex gap-2 flex-wrap">
                    {existingImages.map((img, idx) => (
                        <img key={idx} src={img} alt={`existing${idx}`} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '5px', border: '1px solid #ccc' }} />
                    ))}
                </div>
                <small className="text-muted">Uploading new images will replace all old images.</small>
            </div>
            <div className="mb-3">
                <label className="form-label">Main Image (to replace)</label>
                <input type="file" className="form-control" accept="image/*" onChange={handleMainImageChange} />
                {mainImage && (
                    <div className="mt-2">
                        <img src={URL.createObjectURL(mainImage)} alt="Main" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '5px' }} />
                    </div>
                )}
            </div>
            <div className="mb-3">
                <label className="form-label">Other Images (to replace)</label>
                <input type="file" className="form-control" accept="image/*" multiple onChange={handleOtherImagesChange} />
                <div className="mt-2 d-flex gap-2 flex-wrap">
                    {otherImages.map((img, idx) => (
                        <img key={idx} src={URL.createObjectURL(img)} alt={`Other ${idx}`} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '5px', border: '1px solid #ccc' }} />
                    ))}
                </div>
            </div>
            <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Update Crop'}
                </button>
            </div>
        </form>
    );
};

export default UpdateProductForm;
