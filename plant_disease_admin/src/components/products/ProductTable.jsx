import React, { useEffect, useState } from 'react';
import CardHeader from '@/components/shared/CardHeader';
import CardLoader from '@/components/shared/CardLoader';
import useCardTitleActions from '@/hooks/useCardTitleActions';
import Dropdown from '@/components/shared/Dropdown';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken, getUserId } from '@/utils/token';
import { BsArrowLeft, BsArrowRight, BsDot } from 'react-icons/bs';
import { FiEdit3, FiTrash2 } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const ProductTable = ({ title }) => {
    const navigate = useNavigate();
    const [crops, setCrops] = useState([]);
    const { refreshKey, isRemoved, isExpanded, handleRefresh, handleExpand, handleDelete } = useCardTitleActions();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedCrops = crops.slice(startIndex, endIndex);

    useEffect(() => {
        fetchCrops();
    }, [refreshKey]);

    const fetchCrops = async () => {
        try {
            const userId = getUserId();
            if (!userId) return;
            const response = await axios.get(`${BASE_URL}/crops/user/${userId}`);
            setCrops(response.data);
        } catch (err) {
            console.error("Failed to load crops", err);
        }
    };

    const handleDeleteCrop = async (cropId) => {
        const confirm = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Yes, delete it!'
        });

        if (confirm.isConfirmed) {
            try {
                const token = getToken();
                await axios.delete(`${BASE_URL}/crops/${cropId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                Swal.fire('Deleted!', 'Crop has been deleted.', 'success');
                fetchCrops();
            } catch (err) {
                Swal.fire('Error!', 'Failed to delete crop.', 'error');
            }
        }
    };

    const handleActionClick = (action, cropId) => {
        if (action === 'Delete') {
            handleDeleteCrop(cropId);
        } else if (action === 'Edit') {
            navigate(`/admin/crop/edit/${cropId}`);
        }
    };

    const getDropdownItems = (cropId) => [
        {
            icon: <FiEdit3 />,
            label: 'Edit',
            onClick: () => handleActionClick('Edit', cropId)
        },
        { type: "divider" },
        {
            icon: <FiTrash2 />,
            label: 'Delete',
            onClick: () => handleActionClick('Delete', cropId)
        }
    ];

    if (isRemoved) return null;

    return (
        <div className="col-xxl-12">
            <div className={`card stretch stretch-full ${isExpanded ? "card-expand" : ""} ${refreshKey ? "card-loading" : ""}`}>
                <CardHeader title={title || "All Crops"} refresh={handleRefresh} remove={handleDelete} expanded={handleExpand} />
                <div className="card-body custom-card-action p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Crop Name</th>
                                    <th>Owner</th>
                                    <th>Total KG</th>
                                    <th>Price Per KG</th>
                                    <th>Grading Level</th>
                                    <th>Description</th>
                                    <th>Main Image</th>
                                    <th>Other Images</th>
                                    <th className="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedCrops.map((crop, idx) => (
                                    <tr key={crop._id}>
                                        <td>{startIndex + idx + 1}</td>
                                        <td>{crop.cropname}</td>
                                        <td>
                                            {crop.userid
                                                ? crop.userid.username || crop.userid.email
                                                : <span className="text-muted">Unknown</span>
                                            }
                                        </td>
                                        <td>{crop.totalkg}</td>
                                        <td>{crop.priceperkg}</td>
                                        <td>
                                            <span className="badge bg-success">{crop.gradinglevel}</span>
                                        </td>
                                        <td>{crop.description}</td>
                                        <td>
                                            {/* Show main image */}
                                            {crop.images && crop.images[0] &&
                                                <img src={crop.images[0]} alt="main" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }} />
                                            }
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: 4 }}>
                                                {crop.images && crop.images.slice(1).map((img, i) =>
                                                    <img key={i} src={img} alt={`other${i}`} style={{ width: 35, height: 35, objectFit: 'cover', borderRadius: 4, border: "1px solid #eee" }} />
                                                )}
                                            </div>
                                        </td>
                                        <td className="text-end">
                                            <Dropdown
                                                dropdownItems={getDropdownItems(crop._id)}
                                                triggerClass="avatar-md ms-auto"
                                                triggerPosition="0,28"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                {/* Pagination */}
                <div className="card-footer">
                    <ul className="list-unstyled d-flex align-items-center gap-2 mb-0 pagination-common-style">
                        <li>
                            <Link
                                to="#"
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                className={currentPage === 1 ? 'disabled' : ''}
                            >
                                <BsArrowLeft size={16} />
                            </Link>
                        </li>
                        {Array.from({ length: Math.ceil(crops.length / itemsPerPage) }, (_, index) => {
                            const page = index + 1;
                            const shouldShow =
                                page === 1 ||
                                page === Math.ceil(crops.length / itemsPerPage) ||
                                Math.abs(currentPage - page) <= 1;
                            if (!shouldShow && (page === 2 || page === Math.ceil(crops.length / itemsPerPage) - 1)) {
                                return (
                                    <li key={`dots-${index}`}>
                                        <Link to="#" onClick={e => e.preventDefault()}>
                                            <BsDot size={16} />
                                        </Link>
                                    </li>
                                );
                            }
                            return shouldShow ? (
                                <li key={index}>
                                    <Link
                                        to="#"
                                        onClick={() => setCurrentPage(page)}
                                        className={currentPage === page ? 'active' : ''}
                                    >
                                        {page}
                                    </Link>
                                </li>
                            ) : null;
                        })}
                        <li>
                            <Link
                                to="#"
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(crops.length / itemsPerPage)))}
                                className={currentPage === Math.ceil(crops.length / itemsPerPage) ? 'disabled' : ''}
                            >
                                <BsArrowRight size={16} />
                            </Link>
                        </li>
                    </ul>
                </div>
                <CardLoader refreshKey={refreshKey} />
            </div>
        </div>
    );
};

export default ProductTable;
