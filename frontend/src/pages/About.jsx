import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function About() {
  return (
    <div>
      <Navbar />
      <div className="container mt-5 mb-5">
        <div className="card shadow p-5">
          <h1 className="text-danger mb-4">About BloodLink</h1>
          <p className="lead">
            BloodLink is a <strong>Community Blood Donor Registry and Emergency Request System</strong> built to bridge the critical gap between blood donors, patients, and hospitals.
          </p>
          <h4 className="mt-4">🎯 Our Mission</h4>
          <p>To ensure that no life is lost due to delayed availability of blood. We use real-time technology to instantly connect compatible donors with those in need.</p>
          <h4 className="mt-4">⚙️ How It Works</h4>
          <ol>
            <li><strong>Register:</strong> Donors, Patients, and Hospitals sign up with role-specific details.</li>
            <li><strong>Match:</strong> When a patient requests blood, our engine finds donors with compatible blood groups in the same city.</li>
            <li><strong>Notify:</strong> Matched donors receive a secure email with an Accept link.</li>
            <li><strong>Accept:</strong> Once the donor accepts, contact details are revealed for coordination.</li>
          </ol>
          <h4 className="mt-4">🌍 SDG Alignment</h4>
          <p>
            <strong>SDG-3 (Good Health & Well-being):</strong> Reduces mortality from blood shortages.<br />
            <strong>SDG-11 (Sustainable Cities):</strong> Builds resilient health infrastructure.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}