import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Home() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      
      <div className="container flex-grow-1 d-flex align-items-center mt-4 mb-5">
        <div className="row align-items-center w-100">
          <div className="col-lg-6 mb-5 mb-lg-0">
            <span className="badge bg-danger mb-3 px-3 py-2">Save Lives Today</span>
            <h1 className="display-4 fw-bold mb-4" style={{lineHeight: '1.2'}}>
              Connecting <span style={{color: '#e63946'}}>Blood Donors</span> with Those in Need.
            </h1>
            <p className="lead text-muted mb-5">
              BloodLink is a secure, real-time emergency response system. We instantly match hospitals and patients with compatible, available blood donors in their city.
            </p>
            <div className="d-flex gap-3">
              <Link to="/register?role=donor" className="btn btn-danger btn-lg px-4 py-3 rounded-pill">Become a Donor</Link>
              <Link to="/register?role=patient" className="btn btn-outline-dark btn-lg px-4 py-3 rounded-pill">Request Blood</Link>
            </div>
          </div>
          
          <div className="col-lg-6 text-center">
            <img 
              src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?q=80&w=800&auto=format&fit=crop" 
              alt="Blood Donation" 
              className="img-fluid rounded-4 shadow-lg"
              style={{maxHeight: '500px', objectFit: 'cover'}} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}