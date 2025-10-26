import React, { useEffect, useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken } from '@/utils/token';
import {
  FiBriefcase,   // jobs
  FiUsers,       // users
  FiShoppingCart,// orders
  FiLayers       // crops
} from 'react-icons/fi';

const SiteOverviewStatistics = () => {
  const [stats, setStats] = useState({
    jobsCount: 0,
    usersCount: 0,
    ordersCount: 0,
    cropsCount: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = getToken();
        // Adjust this key if your setToken uses a different name
        const userId =
          localStorage.getItem('userId') ||
          localStorage.getItem('userid') ||
          JSON.parse(localStorage.getItem('user') || '{}')._id;

        if (!userId) {
          setStats({ jobsCount: 0, usersCount: 0, ordersCount: 0, cropsCount: 0 });
          return;
        }

        const headers = { Authorization: `Bearer ${token}` };

        // Fetch in parallel
        const [jobsRes, usersRes, purchasesRes, cropsRes] = await Promise.all([
          axios.get(`${BASE_URL}/jobs/user/${userId}`, { headers }),    // Jobs for this user
          axios.get(`${BASE_URL}/users`, { headers }),                  // All users
          axios.get(`${BASE_URL}/purchases`, { headers }),              // All purchases (we'll filter)
          axios.get(`${BASE_URL}/crops/user/${userId}`, { headers }),   // Crops for this user
        ]);

        // Orders owned by this user: cropid.userid === userId
        const myOrders = Array.isArray(purchasesRes.data)
          ? purchasesRes.data.filter(
              (o) => o?.cropid?.userid && o.cropid.userid.toString() === userId
            )
          : [];

        setStats({
          jobsCount: Array.isArray(jobsRes.data) ? jobsRes.data.length : 0,
          usersCount: Array.isArray(usersRes.data) ? usersRes.data.length : 0,
          ordersCount: myOrders.length,
          cropsCount: Array.isArray(cropsRes.data) ? cropsRes.data.length : 0,
        });
      } catch (e) {
        setStats({ jobsCount: 0, usersCount: 0, ordersCount: 0, cropsCount: 0 });
      }
    };

    fetchStats();
  }, []);

  const data = [
    {
      id: 1,
      icon: <FiBriefcase />,
      title: 'My Jobs',
      count: stats.jobsCount,
      label: `${stats.jobsCount} Job${stats.jobsCount === 1 ? '' : 's'}`,
    },
    {
      id: 2,
      icon: <FiUsers />,
      title: 'Users',
      count: stats.usersCount,
      label: `${stats.usersCount} User${stats.usersCount === 1 ? '' : 's'}`,
    },
    {
      id: 3,
      icon: <FiShoppingCart />,
      title: 'My Orders',
      count: stats.ordersCount,
      label: `${stats.ordersCount} Order${stats.ordersCount === 1 ? '' : 's'}`,
    },
    {
      id: 4,
      icon: <FiLayers />,
      title: 'My Crops',
      count: stats.cropsCount,
      label: `${stats.cropsCount} Crop${stats.cropsCount === 1 ? '' : 's'}`,
    },
  ];

  return (
    <>
      {data.map(({ id, icon, title, count, label }) => (
        <div key={id} className="col-xxl-3 col-md-6">
          <div className="card stretch stretch-full short-info-card">
            <div className="card-body">
              <div className="d-flex align-items-center gap-3 mb-2">
                <div className="avatar-text avatar-lg bg-gray-200 icon">
                  {React.cloneElement(icon, { size: 24 })}
                </div>
                <div>
                  <div className="fs-2 fw-bold text-dark">{count}</div>
                  <div className="fs-14 fw-semibold text-truncate-1-line">{title}</div>
                </div>
              </div>
              <div className="text-end pt-2">
                <span className="fs-12 text-muted">{label}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default SiteOverviewStatistics;
