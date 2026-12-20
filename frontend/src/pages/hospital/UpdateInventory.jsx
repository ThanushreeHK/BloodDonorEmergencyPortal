import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function UpdateInventory() {
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [inv, setInv] = useState({ 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (currentUser) {
        const snap = await getDoc(doc(db, 'inventory', currentUser.uid));
        if (snap.exists()) setInv(snap.data());
      }
      setLoading(false);
    };
    fetch();
  }, [currentUser]);

  const handleSave = async () => {
    try {
      const cleaned = {};
      Object.keys(inv).forEach(k => {
        if (k !== 'hospitalName') cleaned[k] = Math.max(0, Number(inv[k]) || 0);
      });
      cleaned.hospitalName = userProfile?.name || 'Hospital';
      await setDoc(doc(db, 'inventory', currentUser.uid), cleaned, { merge: true });
      toast.success('Inventory saved');
      navigate('/hospital');
    } catch (err) { toast.error('Failed: ' + err.message); }
  };

  if (loading) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">Update Inventory</h2>
        <div className="card shadow"><div className="card-body">
          <div className="row">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
              <div className="col-md-3 mb-3" key={bg}>
                <label className="fw-bold text-danger">{bg}</label>
                <input type="number" min="0" className="form-control" value={inv[bg] || 0}
                  onChange={(e) => setInv({ ...inv, [bg]: parseInt(e.target.value) || 0 })} />
              </div>
            ))}
          </div>
          <button onClick={handleSave} className="btn btn-success w-100 mt-3">💾 Save Inventory</button>
        </div></div>
      </div>
    </div>
  );
}