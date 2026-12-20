import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { Link } from 'react-router-dom';

export default function BloodInventory() {
  const { currentUser } = useAuth();
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (currentUser) {
        const snap = await getDoc(doc(db, 'inventory', currentUser.uid));
        if (snap.exists()) setInventory(snap.data());
      }
      setLoading(false);
    };
    fetch();
  }, [currentUser]);

  if (loading) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <div className="d-flex justify-content-between mb-4">
          <h2>🩸 Blood Inventory</h2>
          <Link to="/hospital" className="btn btn-outline-secondary">Back to Dashboard</Link>
        </div>
        <div className="row">
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
            <div className="col-md-3 mb-3" key={bg}>
              <div className="card text-center shadow-sm p-3">
                <h3 className="text-danger">{bg}</h3>
                <h4>{inventory?.[bg] || 0} <small className="text-muted fs-6">units</small></h4>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}