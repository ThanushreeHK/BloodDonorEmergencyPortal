import React from 'react';

export default function BloodGroupCard({ group, units = 0 }) {
  return (
    <div className="card text-center shadow-sm h-100">
      <div className="card-body">
        <h3 className="text-danger fw-bold">{group}</h3>
        <h4 className="mb-0">{units} <small className="text-muted fs-6">units</small></h4>
      </div>
    </div>
  );
}