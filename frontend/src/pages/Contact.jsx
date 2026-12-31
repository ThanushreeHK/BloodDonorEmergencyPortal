import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { toast } from 'react-toastify';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Thank you! Your message has been sent.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-5 mb-5">
        <div className="row">
          <div className="col-md-5 mb-4">
            <div className="card shadow p-4 h-100">
              <h3 className="text-danger mb-3">Get In Touch</h3>
              <p><strong>📧 Email:</strong> blooddonorportal247@gmail.com</p>
              <p><strong>📞 Phone:</strong> +91 98765 43210</p>
              <p><strong>🏢 Address:</strong> Jain Institute of Technology, Davangere, Karnataka</p>
            </div>
          </div>
          <div className="col-md-7">
            <div className="card shadow p-4">
              <h3 className="text-danger mb-3">Send a Message</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label>Name</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label>Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label>Message</label>
                  <textarea className="form-control" rows="4" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-danger w-100">Send</button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}