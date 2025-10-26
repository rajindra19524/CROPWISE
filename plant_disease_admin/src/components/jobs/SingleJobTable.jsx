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

const SingleJobTable = ({ title }) => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const { refreshKey, isRemoved, isExpanded, handleRefresh, handleExpand, handleDelete } = useCardTitleActions();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedJobs = jobs.slice(startIndex, endIndex);

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const fetchJobs = async () => {
    try {
      const userId = getUserId();
      if (!userId) return;
      const response = await axios.get(`${BASE_URL}/jobs/user/${userId}`);
      setJobs(response.data || []);
      if (currentPage > Math.ceil((response.data || []).length / itemsPerPage)) setCurrentPage(1);
    } catch (err) {
      console.error('Failed to load jobs', err);
    }
  };

  const handleDeleteJob = async (jobId) => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!',
    });

    if (confirm.isConfirmed) {
      try {
        const token = getToken();
        await axios.delete(`${BASE_URL}/jobs/${jobId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        Swal.fire('Deleted!', 'Job has been deleted.', 'success');
        fetchJobs();
      } catch (err) {
        Swal.fire('Error!', 'Failed to delete job.', 'error');
      }
    }
  };

  const handleActionClick = (action, jobId) => {
    if (action === 'Delete') {
      handleDeleteJob(jobId);
    } else if (action === 'Edit') {
      navigate(`/admin/job/edit/${jobId}`);
    }
  };

  const getDropdownItems = (jobId) => [
    { icon: <FiEdit3 />, label: 'Edit', onClick: () => handleActionClick('Edit', jobId) },
    { type: 'divider' },
    { icon: <FiTrash2 />, label: 'Delete', onClick: () => handleActionClick('Delete', jobId) },
  ];

  const RequirementBadge = ({ label, value }) => {
    if (!value) return null;
    return (
      <span
        className="badge bg-secondary"
        style={{
          fontWeight: 500,
          fontSize: '12px',
          lineHeight: '1.2',
          padding: '5px 8px',
          margin: '2px',
        }}
      >
        {label}: {value}
      </span>
    );
  };

  if (isRemoved) return null;

  return (
    <div className="col-xxl-12">
      <div className={`card stretch stretch-full ${isExpanded ? 'card-expand' : ''} ${refreshKey ? 'card-loading' : ''}`}>
        <CardHeader title={title || 'Job List'} refresh={handleRefresh} remove={handleDelete} expanded={handleExpand} />
        <div className="card-body custom-card-action p-0">
          <div className="table-responsive">
            <table
              className="table table-hover mb-0"
              style={{ tableLayout: 'fixed', width: '100%' }}
            >
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>#</th>
                  <th style={{ width: '15%' }}>Title</th>
                  <th style={{ width: '12%' }}>Owner</th>
                  <th style={{ width: '25%' }}>Description</th>
                  <th style={{ width: '28%' }}>Requirements</th>
                  <th style={{ width: '10%' }}>Availability</th>
                  <th style={{ width: '80px' }} className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedJobs.map((job, idx) => (
                  <tr key={job._id}>
                    <td>{startIndex + idx + 1}</td>
                    <td>{job.title}</td>
                    <td>{job.createdBy ? job.createdBy.username || job.createdBy.email : <span className="text-muted">Unknown</span>}</td>
                    
                    {/* Description with 2-line clamp */}
                    <td>
                      <div
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {job.description}
                      </div>
                    </td>

                    {/* Requirements with wrapping badges */}
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                        <RequirementBadge label="Gender" value={job.Gender} />
                        <RequirementBadge label="Edu" value={job.Education_Level} />
                        <RequirementBadge label="Exp" value={job.Years_of_Experience} />
                        <RequirementBadge label="Task" value={job.Preferred_Task} />
                        <RequirementBadge label="Lang" value={job.Language} />
                        <RequirementBadge label="Region" value={job.Region} />
                        <RequirementBadge label="Fitness" value={job.Physical_Fitness} />
                        <RequirementBadge label="Cert" value={job.Certification} />
                        <RequirementBadge label="Transport" value={job.Transport_Access} />
                        <RequirementBadge label="Digital" value={job.Digital_Literacy} />
                      </div>
                    </td>

                    <td>
                      {job.Availability ? (
                        <span className="badge bg-success">{job.Availability}</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="text-end">
                      <Dropdown
                        dropdownItems={getDropdownItems(job._id)}
                        triggerClass="avatar-md ms-auto"
                        triggerPosition="0,28"
                      />
                    </td>
                  </tr>
                ))}
                {paginatedJobs.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      No jobs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="card-footer">
          <ul className="list-unstyled d-flex align-items-center gap-2 mb-0 pagination-common-style">
            <li>
              <Link to="#" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} className={currentPage === 1 ? 'disabled' : ''}>
                <BsArrowLeft size={16} />
              </Link>
            </li>
            {Array.from({ length: Math.ceil(jobs.length / itemsPerPage) || 1 }, (_, index) => {
              const page = index + 1;
              const lastPage = Math.max(1, Math.ceil(jobs.length / itemsPerPage));
              const shouldShow = page === 1 || page === lastPage || Math.abs(currentPage - page) <= 1;

              if (!shouldShow && (page === 2 || page === lastPage - 1)) {
                return (
                  <li key={`dots-${index}`}>
                    <Link to="#" onClick={(e) => e.preventDefault()}>
                      <BsDot size={16} />
                    </Link>
                  </li>
                );
              }
              return shouldShow ? (
                <li key={index}>
                  <Link to="#" onClick={() => setCurrentPage(page)} className={currentPage === page ? 'active' : ''}>
                    {page}
                  </Link>
                </li>
              ) : null;
            })}
            <li>
              <Link
                to="#"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(jobs.length / itemsPerPage) || 1))}
                className={currentPage === Math.ceil(jobs.length / itemsPerPage) ? 'disabled' : ''}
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

export default SingleJobTable;
