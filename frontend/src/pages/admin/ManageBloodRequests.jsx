import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/api';
import Navbar from '../../components/Navbar';
import { toast } from 'react-toastify';

export default function ManageBloodRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    const snap = await getDocs(collection(db, 'requests'));
    setRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, 'requests', id), { status });
      toast.success('Status updated');
      fetchAll();
    } catch (err) { toast.error('Failed'); }
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">Manage All Blood Requests</h2>
        {loading ? <p>Loading...</p> : (
          <div className="card shadow">
            <div className="card-body table-responsive">
              <table className="table table-hover align-middle">
                <thead><tr><th>Date</th><th>Patient</th><th>Blood</th><th>City</th><th>Hospital</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {requests.map(r => (
                    <tr key={r.id}>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>{r.patientName}</td>
                      <td><span className="badge bg-danger">{r.bloodGroup}</span></td>
                      <td>{r.city}</td>
                      <td>{r.hospital}</td>
                      <td>
                        <span className={`badge bg-${r.status === 'accepted' ? 'success' : 'warning'}`}>{r.status}</span>
                      </td>
                      <td>
                        <select className="form-select form-select-sm" value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)}>
                          <option value="pending">Pending</option>
                          <option value="accepted">Accepted</option>
                          <option value="fulfilled">Fulfilled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}