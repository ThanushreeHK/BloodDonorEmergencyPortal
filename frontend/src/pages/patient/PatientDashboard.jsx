import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/api';

export default function PatientDashboard() {
  const { userProfile, currentUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) { setLoading(false); return; }
    const q = query(collection(db, 'requests'), where('patientId', '==', currentUser.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map(d => d.data());
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setRequests(list);
      setLoading(false);
    }, (err) => { console.error(err); setLoading(false); });
    return () => unsub();
  }, [currentUser]);

  const urgencyBadge = (u) => {
    if (u === 'critical') return <span className="badge bg-danger me-1">CRITICAL</span>;
    if (u === 'urgent') return <span className="badge bg-warning text-dark me-1">URGENT</span>;
    return null;
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-5 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Welcome, {userProfile?.name || 'Patient'}</h2>
          <div>
            <Link to="/patient/search" className="btn btn-outline-danger me-2">🔍 Search Donors</Link>
            <Link to="/patient/emergency" className="btn btn-danger">🚨 New Request</Link>
          </div>
        </div>

        <div className="card shadow">
          <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
            <h5 className="mb-0">My Blood Requests (Live)</h5>
            <span className="badge bg-success">auto-updates</span>
          </div>
          <div className="card-body">
            {loading ? (
              <p className="text-center">Loading requests...</p>
            ) : requests.length === 0 ? (
              <p className="text-center text-muted py-4">You haven't made any requests yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Blood Group</th>
                      <th>City</th>
                      <th>Hospital</th>
                      <th>Units</th>
                      <th>Urgency</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req, index) => (
                      <tr key={index}>
                        <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                        <td><span className="badge bg-danger fs-6">{req.bloodGroup}</span></td>
                        <td>{req.city}</td>
                        <td>{req.hospital}</td>
                        <td>{req.units || 1}</td>
                        <td>{urgencyBadge(req.urgency)}</td>
                        <td>
                          {req.status === 'pending' && <span className="badge bg-warning text-dark">Waiting for Donor</span>}
                          {req.status === 'accepted' && <span className="badge bg-info text-dark">Donor Accepted</span>}
                          {req.status === 'fulfilled' && <span className="badge bg-success">Donor Found! ✅</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}