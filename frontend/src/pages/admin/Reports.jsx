import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/api';
import Navbar from '../../components/Navbar';

export default function Reports() {
  const [stats, setStats] = useState({
    users: 0, donors: 0, patients: 0, hospitals: 0,
    requests: 0, accepted: 0, pending: 0,
    totalStock: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const users = (await getDocs(collection(db, 'users'))).docs.map(d => d.data());
      const requests = (await getDocs(collection(db, 'requests'))).docs.map(d => d.data());
      const inventories = (await getDocs(collection(db, 'inventory'))).docs.map(d => d.data());

      let stock = 0;
      inventories.forEach(inv => {
        ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].forEach(bg => {
          stock += Number(inv[bg]) || 0;
        });
      });

      setStats({
        users: users.length,
        donors: users.filter(u => u.role === 'donor').length,
        patients: users.filter(u => u.role === 'patient').length,
        hospitals: users.filter(u => u.role === 'hospital').length,
        requests: requests.length,
        accepted: requests.filter(r => r.status === 'accepted').length,
        pending: requests.filter(r => r.status === 'pending').length,
        totalStock: stock
      });
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div className="text-center mt-5"><h3>Generating Report...</h3></div>;

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">📊 Platform Reports</h2>
        <div className="row">
          <div className="col-md-3 mb-3"><div className="card bg-primary text-white p-3 text-center"><h6>Total Users</h6><h2>{stats.users}</h2></div></div>
          <div className="col-md-3 mb-3"><div className="card bg-success text-white p-3 text-center"><h6>Total Donors</h6><h2>{stats.donors}</h2></div></div>
          <div className="col-md-3 mb-3"><div className="card bg-info text-white p-3 text-center"><h6>Total Hospitals</h6><h2>{stats.hospitals}</h2></div></div>
          <div className="col-md-3 mb-3"><div className="card bg-danger text-white p-3 text-center"><h6>Total Requests</h6><h2>{stats.requests}</h2></div></div>
          <div className="col-md-4 mb-3"><div className="card border-success p-3 text-center"><h6>✅ Accepted Requests</h6><h2>{stats.accepted}</h2></div></div>
          <div className="col-md-4 mb-3"><div className="card border-warning p-3 text-center"><h6>⏳ Pending Requests</h6><h2>{stats.pending}</h2></div></div>
          <div className="col-md-4 mb-3"><div className="card border-danger p-3 text-center"><h6>🩸 Total Blood Stock (Units)</h6><h2>{stats.totalStock}</h2></div></div>
        </div>
      </div>
    </div>
  );
}