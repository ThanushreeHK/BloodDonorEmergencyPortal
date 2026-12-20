import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { userProfile } = useAuth();
  const role = userProfile?.role;

  const links = {
    donor: [
      { to: '/donor', label: '🏠 Dashboard' },
      { to: '/donor/profile', label: '👤 Profile' },
      { to: '/donor/availability', label: '🟢 Availability' },
      { to: '/donor/history', label: '📜 History' },
    ],
    patient: [
      { to: '/patient', label: '🏠 Dashboard' },
      { to: '/patient/emergency', label: '🚨 New Request' },
      { to: '/patient/search', label: '🔍 Search Donors' },
      { to: '/patient/track', label: '📍 Track Requests' },
    ],
    hospital: [
      { to: '/hospital', label: '🏠 Dashboard' },
      { to: '/hospital/profile', label: '👤 Profile' },
      { to: '/hospital/inventory', label: '🩸 Inventory' },
      { to: '/hospital/requests', label: '📋 Requests' },
    ],
    admin: [
      { to: '/admin', label: '🏠 Dashboard' },
      { to: '/admin/users', label: '👥 Users' },
      { to: '/admin/donors', label: '🩸 Donors' },
      { to: '/admin/hospitals', label: '🏥 Hospitals' },
      { to: '/admin/requests', label: '📋 Requests' },
      { to: '/admin/reports', label: '📊 Reports' },
    ]
  };

  return (
    <div className="bg-white shadow-sm p-3 rounded" style={{ minWidth: '220px' }}>
      <h6 className="text-muted text-uppercase mb-3">Menu</h6>
      {(links[role] || []).map(link => (
        <Link key={link.to} to={link.to} className="d-block py-2 px-3 text-decoration-none text-dark rounded hover-bg">
          {link.label}
        </Link>
      ))}
    </div>
  );
}