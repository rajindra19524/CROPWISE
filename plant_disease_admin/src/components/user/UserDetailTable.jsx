import React, { useEffect, useState } from 'react';
import CardHeader from '@/components/shared/CardHeader';
import CardLoader from '@/components/shared/CardLoader';
import useCardTitleActions from '@/hooks/useCardTitleActions';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken } from '@/utils/token';
import { BsArrowLeft, BsArrowRight, BsDot } from 'react-icons/bs';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { Button } from 'react-bootstrap';
import { FiCheckCircle } from 'react-icons/fi';

const UserDetailTable = ({ title }) => {
  const [users, setUsers] = useState([]);
  const [userTypes, setUserTypes] = useState([]);  // <-- roles from API
  const [editingRole, setEditingRole] = useState({}); // { [userId]: roleId }
  const [savingRole, setSavingRole] = useState({});
  const { refreshKey, isRemoved, isExpanded, handleRefresh, handleExpand, handleDelete } = useCardTitleActions();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = users.slice(startIndex, endIndex);

  useEffect(() => {
    // Load users + user types in parallel
    const init = async () => {
      try {
        const token = getToken();
        const [userRes, typeRes] = await Promise.all([
          axios.get(`${BASE_URL}/users`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${BASE_URL}/userTypes`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => axios.get(`${BASE_URL}/userTypes`)),
        ]);
        setUsers(userRes.data || []);
        // Keep only active user types (optional)
        setUserTypes((typeRes.data || []).filter(t => t.status === 'active'));
      } catch (err) {
        console.error('Failed to load data', err);
        Swal.fire('Error!', 'Failed to load users or user types.', 'error');
      }
    };
    init();
  }, [refreshKey]);

  const fetchUsers = async () => {
    try {
      const token = getToken();
      const userRes = await axios.get(`${BASE_URL}/users`, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(userRes.data || []);
    } catch (err) {
      console.error('Failed to load users', err);
      Swal.fire('Error!', 'Failed to load users.', 'error');
    }
  };

  const handleRoleChange = (userId, newRoleId) => {
    setEditingRole(prev => ({ ...prev, [userId]: newRoleId }));
  };

  const handleRoleSave = async (user) => {
    const currentRoleId = user?.usertypeid?._id || '';
    const newRoleId = editingRole[user._id];
    if (!newRoleId || newRoleId === currentRoleId) return;

    setSavingRole(prev => ({ ...prev, [user._id]: true }));
    try {
      const token = getToken();

      // Send the new role by its ID; include other fields if your API requires them
      const updatedUser = {
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        contactNumber: user.contactNumber,
        address: user.address,
        gender: user.gender,
        age: user.age,
        status: user.status,
        usertypeid: newRoleId, // <-- important
      };

      await axios.put(`${BASE_URL}/users/${user._id}`, updatedUser, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({ icon: 'success', title: 'Role updated', timer: 1200, showConfirmButton: false });
      setEditingRole(prev => ({ ...prev, [user._id]: undefined }));
      fetchUsers();
    } catch (err) {
      Swal.fire('Error!', 'Failed to update role.', 'error');
    } finally {
      setSavingRole(prev => ({ ...prev, [user._id]: false }));
    }
  };

  if (isRemoved) return null;

  return (
    <div className="col-xxl-12">
      <div className={`card stretch stretch-full ${isExpanded ? "card-expand" : ""} ${refreshKey ? "card-loading" : ""}`}>
        <CardHeader title={title} refresh={handleRefresh} remove={handleDelete} expanded={handleExpand} />
        <div className="card-body custom-card-action p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th style={{ display: 'none' }}>ID</th>
                  <th>Username</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Recommended Job</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => {
                  const currentRoleId = user?.usertypeid?._id || '';
                  const currentRoleLabel = user?.usertypeid?.usertype || '—';
                  const selectedRoleId = editingRole[user._id] ?? currentRoleId;
                  const isSaving = !!savingRole[user._id];
                  const isUnchanged = !editingRole[user._id] || editingRole[user._id] === currentRoleId;

                  return (
                    <tr key={user._id}>
                      <td style={{ display: 'none' }}>{user._id}</td>
                      <td>{user.username}</td>
                      <td>{user.firstname} {user.lastname}</td>
                      <td>{user.email}</td>
                      <td>{user.contactNumber}</td>
                      <td>{user.address}</td>
                      <td>{user.gender}</td>
                      <td>{user.age}</td>

                      {/* Role dropdown sourced from /userTypes */}
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <select
                            className="form-select form-select-sm"
                            value={selectedRoleId}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                          >
                            {/* If userTypes failed to load, fallback to current */}
                            {userTypes.length === 0 ? (
                              <option value={currentRoleId}>{currentRoleLabel}</option>
                            ) : (
                              userTypes.map(rt => (
                                <option key={rt._id} value={rt._id}>
                                  {rt.usertype}
                                </option>
                              ))
                            )}
                          </select>
                        </div>
                      </td>

                      <td>{user.status}</td>
                      <td>{user.recomendedJob || '—'}</td>

                      <td>
                        <Button
                          variant="success"
                          size="sm"
                          disabled={isUnchanged || isSaving || userTypes.length === 0}
                          onClick={() => handleRoleSave(user)}
                        >
                          {isSaving ? "Saving..." : <FiCheckCircle />}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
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

            {Array.from({ length: Math.ceil(users.length / itemsPerPage) }, (_, index) => {
              const page = index + 1;
              const shouldShow =
                page === 1 ||
                page === Math.ceil(users.length / itemsPerPage) ||
                Math.abs(currentPage - page) <= 1;

              if (!shouldShow && (page === 2 || page === Math.ceil(users.length / itemsPerPage) - 1)) {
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
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(users.length / itemsPerPage)))}
                className={currentPage === Math.ceil(users.length / itemsPerPage) ? 'disabled' : ''}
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

export default UserDetailTable;
