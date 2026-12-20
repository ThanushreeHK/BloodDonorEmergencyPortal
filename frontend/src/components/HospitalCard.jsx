import React from 'react';

export default function HospitalCard({ hospital }) {
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body">
        <h5 className="card-title text-danger">{hospital.name || 'Hospital'}</h5>
        <p className="mb-1"><strong>📍 City:</strong> {hospital.city || 'N/A'}</p>
        <p className="mb-1"><strong>📞 Phone:</strong> {hospital.phone || 'N/A'}</p>
        <p className="mb-0"><strong>📧 Email:</strong> {hospital.email || 'N/A'}</p>
      </div>
    </div>
  );
}