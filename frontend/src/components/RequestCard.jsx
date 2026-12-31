import React from 'react';

export default function RequestCard({ request }) {
  const statusColor = {
    pending: 'warning',
    accepted: 'success',
    fulfilled: 'primary'
  }[request.status] || 'secondary';

  return (
    <div className="card shadow-sm mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h5 className="mb-1">{request.patientName}</h5>
            <p className="mb-1 small text-muted">📍 {request.city} • 🏥 {request.hospital}</p>
          </div>
          <span className={`badge bg-${statusColor}`}>{request.status?.toUpperCase()}</span>
        </div>
        <div className="mt-2">
          <span className="badge bg-danger fs-6">{request.bloodGroup}</span>
        </div>
      </div>
    </div>
  );
}