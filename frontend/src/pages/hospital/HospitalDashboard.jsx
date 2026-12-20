import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LOW_STOCK_THRESHOLD = 5;

export default function HospitalDashboard() {
  const { currentUser, userProfile } = useAuth();
  const [inventory, setInventory] = useState({
    'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    // Create if missing
    const ensureDoc = async () => {
      const invRef = doc(db, 'inventory', currentUser.uid);
      const snap = await getDoc(invRef);
      if (!snap.exists()) {
        await setDoc(invRef, {
          'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0,
          hospitalName: userProfile?.name || 'Hospital'
        });
      }
    };
    ensureDoc();

    // Live listener
    const unsub = onSnapshot(doc(db, 'inventory', currentUser.uid), (snap) => {
      if (snap.exists()) setInventory(snap.data());
      setLoading(false);
    });
    return () => unsub();
  }, [currentUser, userProfile]);

  const handleInventoryChange = (bg, value) => {
    setInventory({ ...inventory, [bg]: Math.max(0, parseInt(value) || 0) });
  };

  const saveInventory = async () => {
    try {
      const invRef = doc(db, 'inventory', currentUser.uid);
      const cleaned = {};
      BLOOD_GROUPS.forEach(bg => { cleaned[bg] = Math.max(0, Number(inventory[bg]) || 0); });
      cleaned.hospitalName = userProfile?.name || 'Hospital';
      await setDoc(invRef, cleaned, { merge: true });
      toast.success('Blood Inventory Updated!');
      setEditing(false);
    } catch (error) {
      console.error('Firebase Error:', error);
      toast.error('Failed: ' + error.message);
    }
  };

  if (loading) return <div className="text-center mt-5"><h3>Loading...</h3></div>;

  const lowStockGroups = BLOOD_GROUPS.filter(bg => (inventory[bg] || 0) < LOW_STOCK_THRESHOLD);

  return (
    <div>
      <Navbar />
      <div className="container mt-5 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>{userProfile?.name || 'Hospital'} Dashboard</h2>
          {!editing ? (
            <button className="btn btn-outline-danger" onClick={() => setEditing(true)}>✏️ Update Inventory</button>
          ) : (
            <button className="btn btn-success" onClick={saveInventory}>💾 Save Changes</button>
          )}
        </div>

        {/* Low stock alert banner */}
        {lowStockGroups.length > 0 && !editing && (
          <div className="alert alert-warning d-flex align-items-center" role="alert">
            <span className="me-2" style={{ fontSize: '1.4rem' }}>⚠️</span>
            <div>
              <strong>Low Stock Alert:</strong> These blood groups are below {LOW_STOCK_THRESHOLD} units:{' '}
              {lowStockGroups.map(bg => (
                <span key={bg} className="badge bg-danger me-1">{bg}</span>
              ))}
            </div>
          </div>
        )}

        <div className="card shadow">
          <div className="card-header bg-danger text-white">
            <h5 className="mb-0">Blood Bank Inventory (Units)</h5>
          </div>
          <div className="card-body">
            <div className="row">
              {BLOOD_GROUPS.map((bg) => {
                const units = inventory[bg] || 0;
                const low = units < LOW_STOCK_THRESHOLD;
                return (
                  <div className="col-md-3 mb-4" key={bg}>
                    <div className={`card text-center h-100 ${low && !editing ? 'border-danger' : ''}`}>
                      <div className="card-body">
                        <h3 className="text-danger mb-3">{bg}</h3>
                        {editing ? (
                          <input
                            type="number"
                            className="form-control text-center"
                            value={units}
                            onChange={(e) => handleInventoryChange(bg, e.target.value)}
                            min="0"
                          />
                        ) : (
                          <>
                            <h4 className={low ? 'text-danger' : ''}>
                              {units} <small className="text-muted fs-6">units</small>
                            </h4>
                            {low && <span className="badge bg-danger mt-2">LOW STOCK</span>}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}