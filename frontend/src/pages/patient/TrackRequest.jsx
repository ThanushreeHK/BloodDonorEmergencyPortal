import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function TrackRequest() {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (currentUser) {
        const q = query(collection(db, 'requests'), where('patientId', '==', currentUser.uid));
        const snap = await getDocs(q);
        setRequests(snap.docs.map(d => d.data()));
      }
      setLoading(false);
    };
    fetch();
  }, [currentUser]);

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">Track Your Requests</h2>
        {loading ? <p>Loading...</p> : requests.length === 0 ? (
          <div className="card shadow p-4 text-center"><p className="text-muted">No requests submitted yet.</p></div>
        ) : (
          requests.map((r, i) => (
            <div className="card shadow mb-3" key={i}>
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <h5>{r.bloodGroup} at {r.hospital}</h5>
                  <span className={`badge bg-${r.status === 'accepted' ? 'success' : r.status === 'fulfilled' ? 'primary' : 'warning'}`}>
                    {r.status.toUpperCase()}
                  </span>
                </div>
                <p className="mb-1 small text-muted">City: {r.city}</p>
                <p className="mb-0 small text-muted">Created: {new Date(r.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}