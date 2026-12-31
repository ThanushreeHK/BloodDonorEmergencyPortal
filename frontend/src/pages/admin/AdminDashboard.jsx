import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/api';
import Navbar from '../../components/Navbar';
import { Modal, Button, Tab, Tabs } from 'react-bootstrap';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend, CartesianGrid
} from 'recharts';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const PIE_COLORS = ['#e63946', '#f77f00', '#fcbf49', '#2a9d8f', '#264653', '#6a4c93', '#3a86ff', '#ff006e'];

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    const unsubReq = onSnapshot(collection(db, 'requests'), (snap) => {
      setRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubInv = onSnapshot(collection(db, 'inventory'), (snap) => {
      setInventory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => { unsubUsers(); unsubReq(); unsubInv(); };
  }, []);

  if (loading) return <div className="text-center mt-5"><h3>Loading Admin Data...</h3></div>;

  const totalDonors = users.filter(u => u.role === 'donor').length;
  const totalPatients = users.filter(u => u.role === 'patient').length;
  const totalHospitals = users.filter(u => u.role === 'hospital').length;
  const totalRequests = requests.length;

  // Chart data
  const bloodGroupData = BLOOD_GROUPS.map(bg => ({
    name: bg,
    value: users.filter(u => u.role === 'donor' && u.bloodGroup === bg).length
  })).filter(d => d.value > 0);

  const statusData = [
    { name: 'Pending', count: requests.filter(r => r.status === 'pending').length, fill: '#fcbf49' },
    { name: 'Accepted', count: requests.filter(r => r.status === 'accepted').length, fill: '#2a9d8f' },
    { name: 'Fulfilled', count: requests.filter(r => r.status === 'fulfilled').length, fill: '#3a86ff' }
  ];

  const stockData = BLOOD_GROUPS.map(bg => ({
    name: bg,
    units: inventory.reduce((sum, inv) => sum + (Number(inv[bg]) || 0), 0)
  }));

  return (
    <div>
      <Navbar />
      <div className="container mt-5 mb-5">
        <h2 className="mb-4">Admin Dashboard</h2>

        {/* Stat cards */}
        <div className="row mb-4">
          <div className="col-md-3 mb-3">
            <div className="card bg-primary text-white shadow text-center p-3">
              <h5>Total Donors</h5><h1>{totalDonors}</h1>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-success text-white shadow text-center p-3">
              <h5>Total Patients</h5><h1>{totalPatients}</h1>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-info text-white shadow text-center p-3">
              <h5>Hospitals</h5><h1>{totalHospitals}</h1>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div className="card bg-danger text-white shadow text-center p-3">
              <h5>Blood Requests</h5><h1>{totalRequests}</h1>
            </div>
          </div>
        </div>

        {/* Charts row */}
        <div className="row mb-4">
          <div className="col-md-6 mb-3">
            <div className="card shadow h-100">
              <div className="card-header bg-dark text-white"><h5 className="mb-0">Donors by Blood Group</h5></div>
              <div className="card-body">
                {bloodGroupData.length === 0 ? (
                  <p className="text-muted text-center">No donors yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={bloodGroupData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                        {bloodGroupData.map((entry, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-6 mb-3">
            <div className="card shadow h-100">
              <div className="card-header bg-dark text-white"><h5 className="mb-0">Requests by Status</h5></div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count">
                      {statusData.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Stock chart */}
        <div className="card shadow mb-4">
          <div className="card-header bg-dark text-white"><h5 className="mb-0">Total Blood Stock Across All Hospitals</h5></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stockData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="units" fill="#e63946" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultActiveKey="users" id="admin-tabs" className="mb-3">
          <Tab eventKey="users" title="Registered Users">
            <div className="card shadow">
              <div className="card-body table-responsive">
                <table className="table table-hover align-middle">
                  <thead><tr><th>Name</th><th>Role</th><th>Email</th><th>City</th><th>Action</th></tr></thead>
                  <tbody>
                    {users.map((user, index) => (
                      <tr key={index}>
                        <td>{user.name || 'Unknown'}</td>
                        <td>
                          <span className={`badge bg-${user.role === 'donor' ? 'primary' : user.role === 'patient' ? 'success' : user.role === 'hospital' ? 'info' : 'dark'}`}>
                            {user.role ? user.role.toUpperCase() : 'UNKNOWN'}
                          </span>
                        </td>
                        <td>{user.email || 'N/A'}</td>
                        <td>{user.city || 'N/A'}</td>
                        <td>
                          <button className="btn btn-sm btn-outline-dark" onClick={() => { setSelectedUser(user); setShowModal(true); }}>
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Tab>

          <Tab eventKey="inventory" title="Hospital Blood Stocks">
            <div className="card shadow">
              <div className="card-body table-responsive">
                <table className="table table-bordered text-center align-middle">
                  <thead className="table-dark">
                    <tr>
                      <th>Hospital Name</th>
                      {BLOOD_GROUPS.map(bg => <th key={bg}>{bg}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.length === 0 ? (
                      <tr><td colSpan={BLOOD_GROUPS.length + 1}>No hospitals have updated inventory yet.</td></tr>
                    ) : (
                      inventory.map((inv, i) => (
                        <tr key={i}>
                          <td className="fw-bold">{inv.hospitalName || 'Unknown Hospital'}</td>
                          {BLOOD_GROUPS.map(bg => (
                            <td key={bg} className={`fw-bold ${(inv[bg] || 0) < 5 ? 'text-danger' : ''}`}>
                              {inv[bg] || 0}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </Tab>
        </Tabs>
      </div>

      {/* User Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="bg-dark text-white"><Modal.Title>User Details</Modal.Title></Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Role:</strong> <span className="text-uppercase">{selectedUser.role}</span></p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>
              <p><strong>City:</strong> {selectedUser.city}</p>
              {selectedUser.role === 'donor' && (
                <>
                  <hr />
                  <p><strong>Blood Group:</strong> <span className="badge bg-danger fs-6">{selectedUser.bloodGroup}</span></p>
                  <p><strong>Available:</strong> {selectedUser.isAvailable ? '✅ Yes' : '❌ No'}</p>
                  <p><strong>Last Donation:</strong> {selectedUser.lastDonationDate ? new Date(selectedUser.lastDonationDate).toLocaleDateString() : 'Never'}</p>
                </>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button></Modal.Footer>
      </Modal>
    </div>
  );
}