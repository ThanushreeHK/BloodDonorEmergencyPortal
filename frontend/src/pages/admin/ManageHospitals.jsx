import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/api';
import Navbar from '../../components/Navbar';

export default function ManageHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const q = query(collection(db, 'users'), where('role', '==', 'hospital'));
      const snap = await getDocs(q);
      setHospitals(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      const invSnap = await getDocs(collection(db, 'inventory'));
      setInventories(invSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">Manage Hospitals</h2>
        {loading ? <p>Loading...</p> : (
          <div className="card shadow"><div className="card-body table-responsive">
            <table className="table table-hover align-middle">
              <thead><tr><th>Hospital</th><th>City</th><th>Phone</th><th>Email</th><th>Inventory Updated</th></tr></thead>
              <tbody>
                {hospitals.map(h => {
                  const inv = inventories.find(i => i.id === h.id);
                  return (
                    <tr key={h.id}>
                      <td className="fw-bold">{h.name}</td>
                      <td>{h.city}</td>
                      <td>{h.phone}</td>
                      <td>{h.email}</td>
                      <td>{inv ? '✅ Yes' : '❌ No'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div></div>
        )}
      </div>
    </div>
  );
}