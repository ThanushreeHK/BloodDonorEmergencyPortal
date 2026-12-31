import React, { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/api';
import Navbar from '../../components/Navbar';

export default function SearchDonors() {
  const [filters, setFilters] = useState({ bloodGroup: '', city: '' });
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();

    // Fetch all available donors of the chosen blood group (no city filter here)
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'donor'),
      where('bloodGroup', '==', filters.bloodGroup),
      where('isAvailable', '==', true)
    );
    const snap = await getDocs(q);
    const all = snap.docs.map(d => d.data());

    // Case-insensitive + whitespace-trimmed city filter in JS
    const searchCity = filters.city.trim().toLowerCase();
    const filtered = all.filter(d =>
      (d.city || '').trim().toLowerCase() === searchCity
    );

    setResults(filtered);
    setSearched(true);
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <h2 className="mb-4">Search Available Donors</h2>
        <div className="card shadow p-4 mb-4">
          <form onSubmit={handleSearch} className="row g-3">
            <div className="col-md-4">
              <label>Blood Group</label>
              <select
                className="form-select"
                value={filters.bloodGroup}
                onChange={(e) => setFilters({ ...filters, bloodGroup: e.target.value })}
                required
              >
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <label>City</label>
              <input
                className="form-control"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                required
              />
            </div>
            <div className="col-md-3 d-flex align-items-end">
              <button className="btn btn-danger w-100">🔍 Search</button>
            </div>
          </form>
        </div>

        {searched && (
          <div className="card shadow">
            <div className="card-header bg-dark text-white">
              <h5 className="mb-0">Results ({results.length})</h5>
            </div>
            <div className="card-body">
              {results.length === 0 ? (
                <p className="text-muted">No available donors found. Try a different blood group or city.</p>
              ) : (
                <table className="table table-hover">
                  <thead>
                    <tr><th>Name</th><th>Blood Group</th><th>City</th></tr>
                  </thead>
                  <tbody>
                    {results.map((d, i) => (
                      <tr key={i}>
                        <td>{d.name}</td>
                        <td><span className="badge bg-danger">{d.bloodGroup}</span></td>
                        <td>{d.city}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className="small text-muted mt-3">
                🔒 Contact details are hidden for privacy. Donors are alerted via email for urgent requests.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}