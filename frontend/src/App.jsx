import TrackIssueDetail from './pages/TrackIssueDetail';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import ReportIssue from './pages/ReportIssue';
import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WorkerDashboard from './pages/WorkerDashboard'; 
import Login from './pages/Login';
import Profile from './pages/Profile';

function RequireCitizenAuth({ children }) {
  const isLoggedIn = localStorage.getItem('isCitizenLoggedIn') === 'true';
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false); 

  const logoUrl = "/logo civicsetu.png";

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    const rawUserCheck = localStorage.getItem('citizenUser');
    if (rawUserCheck && (rawUserCheck.startsWith('{') || rawUserCheck.startsWith('['))) {
      localStorage.removeItem('isCitizenLoggedIn');
      localStorage.removeItem('citizenUser');
      localStorage.removeItem('citizenProfile');
      localStorage.removeItem('citizenIdentifier');
      setUserProfile(null);
    } else {
      const savedProfileString = localStorage.getItem('citizenProfile');
      if (savedProfileString) {
        try {
          const parsedProfile = JSON.parse(savedProfileString);
          setUserProfile({
            name: parsedProfile.fullName || parsedProfile.name || 'Citizen User',
            avatar: parsedProfile.avatar || ''
          });
        } catch (e) {
          setUserProfile({ name: rawUserCheck || 'Citizen User', avatar: '' });
        }
      } else if (rawUserCheck) {
        setUserProfile({ name: rawUserCheck, avatar: '' });
      }
    }

    return () => clearTimeout(timer);
  }, []);

  const handleCitizenLogout = () => {
    localStorage.removeItem('isCitizenLoggedIn');
    localStorage.removeItem('citizenUser');
    localStorage.removeItem('citizenProfile');
    setUserProfile(null);
    setDropdownOpen(false);
    alert('Logged out from Citizen Session safely.');
    window.location.href = "/";
  };

  if (showSplash) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: '#1e3a8a', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '1rem', zIndex: 9999 }}>
        <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '50%', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', animation: 'pulse 1.5s infinite alternate' }}>
          <img src={logoUrl} alt="CivicSetu Logo" style={{ width: '110px', height: '110px', objectFit: 'contain' }} />
        </div>
        <h1 style={{ color: '#ffffff', fontSize: '3rem', fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: 'bold', letterSpacing: '2px', margin: 0 }}>
          CivicSetu
        </h1>
        <style>{`
          @keyframes pulse {
            0% { transform: scale(0.95); box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
            100% { transform: scale(1.05); box-shadow: 0 15px 35px rgba(255,255,255,0.2); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
      <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', backgroundColor: '#f9fafb', padding: '100px 0 0 0', boxSizing: 'border-box' }}>
        
        <nav style={{ 
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4rem', height: '85px', backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 
        }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '1.85rem', fontWeight: '800', color: '#1e3a8a', textDecoration: 'none' }}>
            <img src={logoUrl} alt="Logo" style={{ width: '56px', height: '56px', objectFit: 'contain', filter: 'drop-shadow(0px 2px 5px rgba(0,0,0,0.12))' }} />
            <span style={{ letterSpacing: '-0.5px' }}>CivicSetu</span>
          </Link>

          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none', color: '#4b5563', fontWeight: '500' }}>Home</Link>
            <Link to="/report" style={{ textDecoration: 'none', color: '#4b5563', fontWeight: '500' }}>Report Issue</Link>
            <Link to="/my-reports" style={{ textDecoration: 'none', color: '#4b5563', fontWeight: '500' }}>My Reports</Link>
            
            {/* 👈 FIXED ADMIN DROPDOWN AREA */}
            <div style={{ position: 'relative' }} onMouseLeave={() => setAdminDropdownOpen(false)}>
              <div 
                onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
                style={{ color: '#4b5563', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', paddingBottom: '10px', marginBottom: '-10px' }}
              >
                Admin Panel <span style={{ fontSize: '0.7rem' }}>▼</span>
              </div>
              {adminDropdownOpen && (
                /* The invisible padding bridge prevents the mouse from leaving the active zone */
                <div style={{ position: 'absolute', top: '100%', left: '-20px', paddingTop: '10px', zIndex: 10000 }}>
                  <div style={{ width: '200px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <Link to="/admin-dashboard" onClick={() => setAdminDropdownOpen(false)} style={{ display: 'block', padding: '0.8rem 1rem', textDecoration: 'none', color: '#374151', fontSize: '0.9rem', fontWeight: '500', borderBottom: '1px solid #f3f4f6' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                      🏢 Department Access
                    </Link>
                    <Link to="/worker-dashboard" onClick={() => setAdminDropdownOpen(false)} style={{ display: 'block', padding: '0.8rem 1rem', textDecoration: 'none', color: '#374151', fontSize: '0.9rem', fontWeight: '500' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                      👷 Worker Access
                    </Link>
                  </div>
                </div>
              )}
            </div>
            
            {/* 👈 FIXED CITIZEN PROFILE DROPDOWN AREA */}
            {userProfile ? (
              <div style={{ position: 'relative', marginLeft: '0.5rem', borderLeft: '1px solid #e5e7eb', paddingLeft: '1rem' }} onMouseLeave={() => setDropdownOpen(false)}>
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', padding: '0.4rem 0.9rem', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', color: '#1e3a8a', fontFamily: 'inherit' }}
                >
                  {userProfile.avatar ? (
                    <img src={userProfile.avatar} alt="Profile" style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '1rem' }}>👤</span>
                  )}
                  <span>{userProfile.name}</span>
                  <span style={{ fontSize: '0.65rem', color: '#6b7280' }}>▼</span>
                </button>

                {dropdownOpen && (
                  /* The invisible padding bridge prevents the mouse from leaving the active zone */
                  <div style={{ position: 'absolute', top: '100%', right: 0, paddingTop: '10px', zIndex: 10000 }}>
                    <div style={{ width: '170px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} style={{ display: 'block', padding: '0.7rem 1rem', textDecoration: 'none', color: '#374151', fontSize: '0.9rem', fontWeight: '500' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                        👤 My Profile
                      </Link>
                      <button onClick={handleCitizenLogout} style={{ display: 'block', width: '100%', padding: '0.7rem 1rem', border: 'none', backgroundColor: 'transparent', textAlign: 'left', color: '#ef4444', fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer', borderTop: '1px solid #f3f4f6' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                        🚪 Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 'bold', border: '1px solid #2563eb', padding: '0.3rem 0.8rem', borderRadius: '4px' }}>
                Citizen Login
              </Link>
            )}
          </div>
        </nav>

        <div style={{ padding: '0 2rem 2rem 2rem', boxSizing: 'border-box' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/worker-dashboard" element={<WorkerDashboard />} /> 
            <Route path="/login" element={<Login />} />
            <Route path="/track/:reportId" element={<TrackIssueDetail />} />
            <Route path="/report" element={<RequireCitizenAuth><ReportIssue /></RequireCitizenAuth>} />
            <Route path="/my-reports" element={<RequireCitizenAuth><CitizenDashboard /></RequireCitizenAuth>} />
            <Route path="/profile" element={<RequireCitizenAuth><Profile /></RequireCitizenAuth>} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;