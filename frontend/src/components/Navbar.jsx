import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { auth } from '../services/api';
import { signOut } from 'firebase/auth';

export default function Navbar() {
  const { currentUser, userProfile } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotification();
  const [showNotif, setShowNotif] = useState(false);
  const [dark, setDark] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('theme') === 'dark';
    setDark(saved);
    document.documentElement.setAttribute('data-bs-theme', saved ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    document.documentElement.setAttribute('data-bs-theme', next ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (userProfile?.role === 'patient') return '/patient';
    if (userProfile?.role === 'hospital') return '/hospital';
    if (userProfile?.role === 'admin') return '/admin';
    return '/donor';
  };

  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary sticky-top shadow-sm py-3">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center fw-bold" to="/" style={{ color: '#e63946', fontSize: '1.5rem' }}>
          <img src="/logo.png" alt="BloodLink" width="34" height="34" className="me-2" />
          BloodLink
        </Link>

        <div className="ms-auto d-flex align-items-center gap-2">
          <button
            className="btn btn-outline-secondary rounded-circle"
            onClick={toggleTheme}
            title="Toggle dark mode"
            style={{ width: 40, height: 40 }}
          >
            {dark ? '☀️' : '🌙'}
          </button>

          {currentUser ? (
            <>
              <div className="position-relative">
                <button
                  className="btn btn-light rounded-circle position-relative"
                  onClick={() => setShowNotif(!showNotif)}
                  style={{ width: 40, height: 40 }}
                >
                  🔔
                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotif && (
                  <div
                    className="position-absolute end-0 mt-2 bg-body shadow rounded p-2"
                    style={{ width: 320, maxHeight: 400, overflowY: 'auto', zIndex: 1000 }}
                  >
                    <h6 className="border-bottom pb-2 mb-2">Notifications</h6>
                    {notifications.length === 0 ? (
                      <p className="text-muted small mb-0">No notifications yet.</p>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className={`p-2 mb-1 rounded ${n.read ? 'bg-body-tertiary' : 'bg-warning-subtle'}`}
                          style={{ cursor: 'pointer', fontSize: '0.85rem' }}
                          onClick={() => !n.read && markAsRead(n.id)}
                        >
                          <strong>{n.title}</strong>
                          <div className="text-muted small">{n.message}</div>
                          <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                            {new Date(n.createdAt).toLocaleString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <span className="text-body-secondary me-2 d-none d-md-inline fw-medium">
                Hi, {userProfile?.name?.split(' ')[0] || 'User'}
              </span>
              <Link to={getDashboardLink()} className="btn btn-outline-danger btn-sm rounded-pill px-3">Dashboard</Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm rounded-pill px-3">Logout</button>
            </>
          ) : (
            <Link to='/login' className='btn btn-danger rounded-pill px-4'>Login / Register</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
