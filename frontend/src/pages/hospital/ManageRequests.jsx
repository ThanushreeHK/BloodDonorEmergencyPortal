import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { toast } from 'react-toastify';

export default function ManageRequests() {
  const { userProfile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    const snap = await getDocs(collection(db, 'requests'));
    const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    setRequests(all.filter(r => r.city?.toLowerCase() === userProfile?.city?.toLowerCase()));
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, [userProfile]);

  const updateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, 'requests', id), { status });
      toast.success('Status updated');
      fetchAll();
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">Requests in {userProfile?.city}</h2>
        {loading ? <p>Loading...</p> : requests.length === 0 ? (
          <div className="card shadow p-4 text-center"><p className="text-muted">No requests in your city.</p></div>
        ) : (
          <div className="card shadow"><div className="card-body table-responsive">
            <table className="table table-hover">
              <thead><tr><th>Patient</th><th>Blood</th><th>Hospital</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>{r.patientName}</td>
                    <td><span className="badge bg-danger">{r.bloodGroup}</span></td>
                    <td>{r.hospital}</td>
                    <td><span className="badge bg-secondary">{r.status}</span></td>
                    <td>
                      <button className="btn btn-sm btn-success me-2" onClick={() => updateStatus(r.id, 'fulfilled')}>Mark Fulfilled</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}
      </div>
    </div>
  );
} 