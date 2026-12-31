import React, { useState } from 'react';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export default function EmergencyRequest() {
  const { currentUser } = useAuth();
  const { refreshNotifications } = useNotification();
  const [formData, setFormData] = useState({
    patientName: '',
    patientPhone: '',
    bloodGroup: 'A+',
    city: '',
    hospital: '',
    units: 1,
    urgency: 'urgent'
  });
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponseMsg('');
    try {
      const payload = { ...formData, patientId: currentUser.uid, units: Number(formData.units) };
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/requests`, payload);
      toast.success('Emergency request sent!');
      setResponseMsg(res.data.message);
      refreshNotifications();
    } catch (err) {
      toast.error('Failed to send request.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card shadow border-danger">
              <div className="card-header bg-danger text-white text-center">
                <h4 className="mb-0">Create Emergency Request</h4>
              </div>
              <div className="card-body">
                {responseMsg && <div className="alert alert-success">{responseMsg}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label>Patient Name</label>
                    <input type="text" className="form-control" name="patientName" onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label>Contact Number</label>
                    <input type="tel" className="form-control" name="patientPhone" value={formData.patientPhone} onChange={handleChange} required />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label>Blood Group Needed</label>
                      <select className="form-select" name="bloodGroup" onChange={handleChange}>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label>Units Needed</label>
                      <input type="number" min="1" max="10" className="form-control" name="units" value={formData.units} onChange={handleChange} required />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label>Urgency</label>
                    <select className="form-select" name="urgency" value={formData.urgency} onChange={handleChange}>
                      <option value="critical">🚨 Critical (Immediate)</option>
                      <option value="urgent">⚠️ Urgent (Within hours)</option>
                      <option value="normal">Normal</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label>City (Must match donor's city)</label>
                    <input type="text" className="form-control" name="city" onChange={handleChange} required placeholder="e.g., Bangalore" />
                  </div>
                  <div className="mb-3">
                    <label>Hospital Name</label>
                    <input type="text" className="form-control" name="hospital" onChange={handleChange} required />
                  </div>
                  <button type="submit" className="btn btn-danger w-100" disabled={loading}>
                    {loading ? 'Searching for Donors...' : '🚨 Send Emergency Request'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}