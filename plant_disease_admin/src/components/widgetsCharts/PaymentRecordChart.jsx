import React, { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import axios from 'axios';
import BASE_URL from '../../config/apiConfig';
import { getToken } from '@/utils/token';
import useCardTitleActions from '@/hooks/useCardTitleActions';
import CardHeader from '@/components/shared/CardHeader';
import CardLoader from '@/components/shared/CardLoader';

const PaymentRecordChart = () => {
  const [chartOptions, setChartOptions] = useState({});
  const [summary, setSummary] = useState({
    pending: { count: 0, amount: 0 },
    confirmed: { count: 0, amount: 0 },
    revenue: 0,
  });

  const { refreshKey, isRemoved, isExpanded, handleRefresh, handleExpand, handleDelete } = useCardTitleActions();

  useEffect(() => {
    fetchAndProcessPurchases();
    // eslint-disable-next-line
  }, [refreshKey]);

  async function fetchAndProcessPurchases() {
    try {
      const token = getToken();

      // Resolve current user id (adjust the keys if your app stores it differently)
      const userId =
        localStorage.getItem('userId') ||
        localStorage.getItem('userid') ||
        JSON.parse(localStorage.getItem('user') || '{}')._id;

      if (!userId) {
        setChartOptions({});
        setSummary({ pending: { count: 0, amount: 0 }, confirmed: { count: 0, amount: 0 }, revenue: 0 });
        return;
      }

      const res = await axios.get(`${BASE_URL}/purchases/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const purchases = Array.isArray(res.data) ? res.data : [];

      // 1) Group by month and status (pending/confirmed)
      const grouped = groupByMonth(purchases);
      const months = Object.keys(grouped).sort(); // e.g., ["2025-07","2025-08"]

      // 2) Series (amounts)
      const pendingSeries = months.map((m) => grouped[m].pending.amount);
      const confirmedSeries = months.map((m) => grouped[m].confirmed.amount);

      // 3) Chart options
      setChartOptions({
        chart: { type: 'line', height: 350 },
        series: [
          { name: 'Pending', data: pendingSeries },
          { name: 'Confirmed', data: confirmedSeries },
        ],
        xaxis: { categories: months },
        yaxis: { labels: { formatter: (val) => `Rs. ${Number(val).toLocaleString()}` } },
        stroke: { width: 3 },
        dataLabels: { enabled: false },
        tooltip: {
          y: { formatter: (val) => `Rs. ${Number(val).toLocaleString()}` },
        },
      });

      // 4) Totals/summary
      const totals = purchases.reduce(
        (acc, p) => {
          const status = (p.status || '').toLowerCase(); // "pending" | "confirmed"
          const amount = Number(p.totalprice || 0);

          if (status === 'pending') {
            acc.pending.count += 1;
            acc.pending.amount += amount;
          } else if (status === 'confirmed') {
            acc.confirmed.count += 1;
            acc.confirmed.amount += amount;
            acc.revenue += amount; // revenue = confirmed amount
          }
          return acc;
        },
        { pending: { count: 0, amount: 0 }, confirmed: { count: 0, amount: 0 }, revenue: 0 }
      );

      setSummary(totals);
    } catch (e) {
      setChartOptions({});
      setSummary({ pending: { count: 0, amount: 0 }, confirmed: { count: 0, amount: 0 }, revenue: 0 });
    }
  }

  // Use createdAt if present; otherwise derive time from Mongo ObjectId
  function getDateFromDoc(doc) {
    if (doc.createdAt) return new Date(doc.createdAt);
    // Fallback from ObjectId: first 8 hex chars = epoch seconds
    const hex = String(doc._id || '').slice(0, 8);
    const seconds = parseInt(hex, 16);
    if (!Number.isFinite(seconds)) return new Date();
    return new Date(seconds * 1000);
  }

  function groupByMonth(items) {
    const result = {};
    items.forEach((p) => {
      const date = getDateFromDoc(p);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const status = (p.status || '').toLowerCase(); // "pending" | "confirmed"
      const amount = Number(p.totalprice || 0);

      if (!result[monthKey]) {
        result[monthKey] = {
          pending: { count: 0, amount: 0 },
          confirmed: { count: 0, amount: 0 },
        };
      }
      if (status === 'pending' || status === 'confirmed') {
        result[monthKey][status].count += 1;
        result[monthKey][status].amount += amount;
      }
    });
    return result;
  }

  if (isRemoved) return null;

  return (
    <div className="col-xxl-8">
      <div className={`card stretch stretch-full ${isExpanded ? 'card-expand' : ''} ${refreshKey ? 'card-loading' : ''}`}>
        <CardHeader title={'Payment Record'} refresh={handleRefresh} remove={handleDelete} expanded={handleExpand} />
        <div className="card-body custom-card-action p-0">
          {chartOptions.series && (
            <ReactApexChart options={chartOptions} series={chartOptions.series} height={377} />
          )}
        </div>

        <div className="card-footer">
          <div className="row g-4">
            <Card
              bg_color={'bg-primary'}
              price={summary.pending.amount.toLocaleString()}
              progress={'100%'}
              title={`Pending (${summary.pending.count})`}
            />
            <Card
              bg_color={'bg-success'}
              price={summary.confirmed.amount.toLocaleString()}
              progress={'100%'}
              title={`Confirmed (${summary.confirmed.count})`}
            />
            <Card
              bg_color={'bg-dark'}
              price={summary.revenue.toLocaleString()}
              progress={'100%'}
              title={'Total Revenue'}
            />
          </div>
        </div>

        <CardLoader refreshKey={refreshKey} />
      </div>
    </div>
  );
};

export default PaymentRecordChart;

const Card = ({ title, price, progress, bg_color }) => (
  <div className="col-lg-3">
    <div className="p-3 border border-dashed rounded">
      <div className="fs-12 text-muted mb-1">{title}</div>
      <h6 className="fw-bold text-dark">Rs. {price}</h6>
      <div className="progress mt-2 ht-3">
        <div className={`progress-bar ${bg_color}`} role="progressbar" style={{ width: progress }}></div>
      </div>
    </div>
  </div>
);
