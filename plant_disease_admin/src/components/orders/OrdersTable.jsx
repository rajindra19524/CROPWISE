import React, { useEffect, useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig'; // update path as needed
import { getToken, getUserId } from '@/utils/token';
import Swal from 'sweetalert2';
import { Button } from 'react-bootstrap';
import { BsArrowLeft, BsArrowRight, BsDot } from 'react-icons/bs';

const OrdersTable = () => {
  const [orders, setOrders] = useState([]);
  const [saving, setSaving] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const userId = getUserId();

  // Fetch purchases for this user
  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line
  }, []);

  const fetchOrders = async () => {
    try {
      const token = getToken();
      const res = await axios.get(`${BASE_URL}/purchases`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Only orders where cropid.userid === userId
      const myOrders = res.data.filter(
        (o) => o.cropid && o.cropid.userid && o.cropid.userid.toString() === userId
      );
      setOrders(myOrders);
    } catch (err) {
      Swal.fire('Error', 'Failed to load orders', 'error');
    }
  };

  const handleConfirm = async (order) => {
    setSaving((prev) => ({ ...prev, [order._id]: true }));
    try {
      const token = getToken();
      await axios.put(
        `${BASE_URL}/purchases/${order._id}`,
        { ...order, status: 'Confirmed' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire({ icon: 'success', title: 'Order Confirmed!', timer: 1200, showConfirmButton: false });
      fetchOrders();
    } catch (err) {
      Swal.fire('Error', 'Failed to update order.', 'error');
    } finally {
      setSaving((prev) => ({ ...prev, [order._id]: false }));
    }
  };

  // Pagination logic
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = orders.slice(startIndex, endIndex);

  return (
    <div className="col-xxl-12">
      <div className="card stretch stretch-full">
        <div className="card-header">
          <h4>My Purchases</h4>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Crop Image</th>
                  <th>Crop Name</th>
                  <th>Grade</th>
                  <th>Total KG</th>
                  <th>Price/KG</th>
                  <th>Total Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center">No orders found.</td>
                  </tr>
                )}
                {paginatedOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      {order.cropid?.images?.[0] ? (
                        <img
                          src={order.cropid.images[0]}
                          alt="crop"
                          width={50}
                          height={40}
                          style={{ objectFit: 'cover', borderRadius: 6 }}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{order.cropid?.cropname}</td>
                    <td>{order.cropid?.gradinglevel}</td>
                    <td>{order.totalkg}</td>
                    <td>{order.cropid?.priceperkg}</td>
                    <td>{order.totalprice}</td>
                    <td>
                      <span
                        className={`badge bg-${order.status === "Confirmed" ? "success" : "warning"}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      {order.status === "Pending" ? (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleConfirm(order)}
                          disabled={!!saving[order._id]}
                        >
                          {saving[order._id] ? "Saving..." : "Mark as Confirmed"}
                        </Button>
                      ) : (
                        <span>-</span>
                      )}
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
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className={`btn btn-link p-0${currentPage === 1 ? ' disabled' : ''}`}
              >
                <BsArrowLeft size={16} />
              </button>
            </li>
            {Array.from({ length: Math.ceil(orders.length / itemsPerPage) }, (_, index) => {
              const page = index + 1;
              const shouldShow =
                page === 1 ||
                page === Math.ceil(orders.length / itemsPerPage) ||
                Math.abs(currentPage - page) <= 1;
              if (!shouldShow && (page === 2 || page === Math.ceil(orders.length / itemsPerPage) - 1)) {
                return (
                  <li key={`dots-${index}`}>
                    <BsDot size={16} />
                  </li>
                );
              }
              return shouldShow ? (
                <li key={index}>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`btn btn-link p-0${currentPage === page ? ' active' : ''}`}
                  >
                    {page}
                  </button>
                </li>
              ) : null;
            })}
            <li>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(orders.length / itemsPerPage)))}
                className={`btn btn-link p-0${currentPage === Math.ceil(orders.length / itemsPerPage) ? ' disabled' : ''}`}
              >
                <BsArrowRight size={16} />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OrdersTable;
