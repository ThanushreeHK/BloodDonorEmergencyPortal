import React, { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function HospitalProfile() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', city: '', phone: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (currentUser) {
        const snap = await getDoc(doc(db, 'users', currentUser.uid));
        if (snap.exists()) setForm(snap.data());
      }
      setLoading(false);
    };
    fetch();
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        name: form.name, city: form.city, phone: form.phone
      });
      toast.success('Profile updated');
      navigate('/hospital');
    } catch (err) { toast.error('Failed'); }
  };

  if (loading) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card shadow">
              <div className="card-header bg-danger text-white"><h4 className="mb-0">Hospital Profile</h4></div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3"><label>Hospital Name</label><input className="form-control" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                  <div className="mb-3"><label>City</label><input className="form-control" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
                  <div className="mb-3"><label>Phone</label><input className="form-control" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
                  <button className="btn btn-danger w-100">Save</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}