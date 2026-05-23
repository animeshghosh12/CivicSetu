import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import WorkerInfo from './WorkerInfo'; // Imported new component

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function ChangeMapView({ center }) {
  const map = useMap();
  map.setView(center, 14);
  return null;
}

const WORKER_PASSKEYS = {
  'Roads & Transport': 'ROAD_KEY26',
  'Water Management': 'WATER_KEY26',
  'Sanitation & Garbage': 'SANI_KEY26',
  'Electricity & Streetlights': 'ELEC_KEY26',
  'Drainage': 'DRAIN_KEY26',
  'Police': 'POLICE_KEY26',
  'Traffic': 'TRAF_KEY26',
  'Health': 'HEAL_KEY26',
  'Transport': 'TRANS_KEY26',
  'Fire & Emergency': 'FIRE_KEY26',
  'Town Planning': 'TOWN_KEY26',
  'Encroachment': 'ENCRO_KEY26',
  'Parks & Gardens': 'PARK_KEY26',
  'Grievance': 'GRIEV_KEY26'
};

function WorkerDashboard() {
  const [selectedDept, setSelectedDept] = useState(() => localStorage.getItem('workerSelectedDept') || null);
  const [workerDb, setWorkerDb] = useState(() => JSON.parse(localStorage.getItem('civic_worker_accounts')) || []);
  const [activeWorker, setActiveWorker] = useState(() => JSON.parse(localStorage.getItem('active_worker_session')) || null);

  // Added state for Worker Info toggle
  const [showWorkerInfo, setShowWorkerInfo] = useState(false);

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passkey, setPasskey] = useState('');

  const [allIssues, setAllIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([22.5726, 88.4319]);
  const [hoveredButton, setHoveredButton] = useState(null); 
  const [isSubmittingLog, setIsSubmittingLog] = useState(null);

  const mapSectionRef = useRef(null);

  const DEPARTMENTS_LIST = [
    { id: 'Roads & Transport', label: 'Roads & Transport Department' },
    { id: 'Water Management', label: 'Water Management Department' },
    { id: 'Sanitation & Garbage', label: 'Sanitation & Garbage Department' },
    { id: 'Electricity & Streetlights', label: 'Electricity & Streetlights Department' },
    { id: 'Drainage', label: 'Drainage Department' },
    { id: 'Police', label: 'Police Department' },
    { id: 'Traffic', label: 'Traffic Department' },
    { id: 'Health', label: 'Health Department' },
    { id: 'Transport', label: 'Transport Department' },
    { id: 'Fire & Emergency', label: 'Fire & Emergency Department' },
    { id: 'Town Planning', label: 'Town Planning Department' },
    { id: 'Encroachment', label: 'Encroachment Department' },
    { id: 'Parks & Gardens', label: 'Parks & Gardens Department' },
    { id: 'Grievance', label: 'Grievance Department' }
  ];

  const fetchIssues = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/issues/all');
      if (response.data.success) {
        const normalizedData = response.data.data.map(issue => {
          let cat = issue.category;
          if (cat === 'Road' || cat === 'Roads') cat = 'Roads & Transport';
          if (cat === 'Water') cat = 'Water Management';
          return { ...issue, category: cat };
        });
        setAllIssues(normalizedData);
      }
    } catch (error) {
      console.error("Database connection failure:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  useEffect(() => {
    localStorage.setItem('workerSelectedDept', selectedDept || '');
    localStorage.setItem('civic_worker_accounts', JSON.stringify(workerDb));
    localStorage.setItem('active_worker_session', JSON.stringify(activeWorker));
  }, [selectedDept, workerDb, activeWorker]);

  const handleDeptSwitch = (deptId) => {
    setShowWorkerInfo(false); // Reset to main dashboard on switch
    setSelectedDept(deptId);
    if (activeWorker && activeWorker.dept !== deptId) {
      setActiveWorker(null); 
    }
  };

  const handleLogout = () => {
    setActiveWorker(null);
    localStorage.removeItem('active_worker_session');
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!selectedDept) return alert("Select a department first.");

    if (isSignUp) {
      const requiredKey = WORKER_PASSKEYS[selectedDept];
      if (passkey !== requiredKey) {
        return alert(`❌ Incorrect Secure Passkey for the ${selectedDept} department. Access denied.`);
      }

      const exists = workerDb.find(w => w.email === email);
      if (exists) return alert("Worker email already registered.");

      const newWorker = { email, password, dept: selectedDept };
      setWorkerDb([...workerDb, newWorker]);
      alert("✅ Worker Registered Successfully! You can now log in.");
      setIsSignUp(false);
      setPassword('');
      setPasskey('');

    } else {
      const match = workerDb.find(w => w.email === email && w.password === password && w.dept === selectedDept);
      if (match) {
        setActiveWorker(match);
        setEmail('');
        setPassword('');
      } else {
        alert("❌ Invalid email, password, or department assignment.");
      }
    }
  };

  const handleWorkerProgress = async (issueId) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/update-status/${issueId}`, { status: 'In Progress' });
      if (res.data.success) fetchIssues();
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  const handleWorkerComplete = async (e, issueId) => {
    e.preventDefault();
    const comment = e.target.comment.value;
    const file = e.target.image.files[0];
    
    if (!comment || !file) return alert("Both photo and comment are mandatory.");

    setIsSubmittingLog(issueId);
    const formData = new FormData();
    
    formData.append('resolutionText', 'WORKER_SUBMITTED|' + comment);
    formData.append('status', 'In Progress'); 
    formData.append('resolutionImage', file);

    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/resolve-issue/${issueId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data.success) {
        alert("✅ Work submitted successfully! Pending Departmental Officer verification.");
        fetchIssues();
      }
    } catch (err) {
      alert("❌ Failed to submit completion data.");
    } finally {
      setIsSubmittingLog(null);
    }
  };

  const assignedWorks = allIssues.filter(issue => 
    issue.category === selectedDept && 
    (issue.status === 'Pending' || issue.status === 'In Progress')
  );

  useEffect(() => {
    if (assignedWorks.length > 0 && assignedWorks[0].location?.lat) {
      setMapCenter([assignedWorks[0].location.lat, assignedWorks[0].location.lng]);
    }
  }, [selectedDept, allIssues]);

  const getStatusStyle = (status) => {
    if (status === 'Resolved') return { backgroundColor: '#dcfce7', color: '#15803d' };
    if (status === 'In Progress') return { backgroundColor: '#dbeafe', color: '#1d4ed8' };
    if (status === 'Rejected') return { backgroundColor: '#fef2f2', color: '#dc2626' };
    return { backgroundColor: '#fef9c3', color: '#a16207' };
  };

  return (
    <div style={{ display: 'flex', width: '100%', gap: '2rem', boxSizing: 'border-box', fontFamily: 'system-ui, -apple-system, sans-serif', margin: 0, padding: 0 }}>
      
      {/* SIDEBAR BLOCK */}
      <div style={{ width: '350px', minWidth: '350px', backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: 'var(--card-shadow)', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 130px)', position: 'sticky', top: '90px', boxSizing: 'border-box' }}>
        
        {/* NEW BUTTON ADDED HERE */}
        <button type="button" onClick={() => setShowWorkerInfo(true)} style={{ backgroundColor: '#6366f1', color: 'white', width: '100%', marginBottom: '1rem', padding: '0.75rem', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
          Worker's Information
        </button>

        <button type="button" onClick={() => window.location.href="/"} style={{ backgroundColor: '#ef4444', color: 'white', width: '100%', marginBottom: '1.5rem', padding: '0.75rem', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
          Exit System
        </button>
        <h3 style={{ color: '#1e3a8a', margin: '0 0 1rem 0', borderBottom: '2px solid #f3f4f6', paddingBottom: '0.5rem' }}>👷 Field Worker Hub</h3>
        
        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
          {DEPARTMENTS_LIST.map((dept) => {
            return (
              <button 
                key={dept.id} 
                type="button" 
                onClick={() => handleDeptSwitch(dept.id)}
                onMouseEnter={() => setHoveredButton(dept.id)}
                onMouseLeave={() => setHoveredButton(null)}
                style={{ 
                  width: '100%', padding: '0.85rem 0.75rem', fontSize: '0.85rem', fontWeight: 'bold', textAlign: 'left', borderRadius: '8px', border: 'none', cursor: 'pointer', 
                  backgroundColor: selectedDept === dept.id ? '#10b981' : '#f3f4f6', color: selectedDept === dept.id ? 'white' : '#1f2937', marginBottom: '0.5rem', fontFamily: 'inherit',
                  display: 'block', transform: hoveredButton === dept.id ? 'scale(1.02)' : 'scale(1)', boxShadow: hoveredButton === dept.id ? '0 4px 12px rgba(0,0,0,0.06)' : 'none',
                  transition: 'transform 0.2s, background-color 0.2s, color 0.2s'
                }}
              >
                <span>🔧 {dept.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* CORE WORKSPACE AREA */}
      <div style={{ flex: 1, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
        
        {showWorkerInfo ? (
            <WorkerInfo onBack={() => setShowWorkerInfo(false)} />
        ) : !selectedDept ? (
          <div className="card" style={{ textAlign: 'center', paddingTop: '5rem', height: '100%' }}>
            <h2 style={{ color: '#6b7280' }}>← Please select your department to view Assigned Works.</h2>
          </div>
        ) : !activeWorker ? (
          
          <div className="card" style={{ maxWidth: '450px', margin: '4rem auto', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', backgroundColor: '#f3f4f6', borderRadius: '8px', padding: '4px' }}>
              <button onClick={() => setIsSignUp(false)} style={{ flex: 1, padding: '0.5rem', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: !isSignUp ? 'white' : 'transparent', boxShadow: !isSignUp ? '0 2px 4px rgba(0,0,0,0.1)' : 'none', color: !isSignUp ? '#1e3a8a' : '#6b7280' }}>Login</button>
              <button onClick={() => setIsSignUp(true)} style={{ flex: 1, padding: '0.5rem', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: isSignUp ? 'white' : 'transparent', boxShadow: isSignUp ? '0 2px 4px rgba(0,0,0,0.1)' : 'none', color: isSignUp ? '#1e3a8a' : '#6b7280' }}>Sign Up</button>
            </div>

            <h3 style={{ color: '#1e3a8a', margin: '0 0 1rem 0', textAlign: 'center' }}>
              👷 {selectedDept} Access
            </h3>

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', fontWeight: 'bold' }}>Worker Email</label>
                <input type="email" placeholder="worker@civic.gov" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', fontWeight: 'bold' }}>Account Password</label>
                <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} required />
              </div>
              
              {isSignUp && (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', fontWeight: 'bold', color: '#dc2626' }}>Secure Department Passkey *</label>
                  <input type="text" placeholder="Required for registration" value={passkey} onChange={(e) => setPasskey(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #fca5a5', backgroundColor: '#fef2f2', boxSizing: 'border-box' }} required />
                  <span style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '4px', display: 'block' }}>Ask your department head for the registration key.</span>
                </div>
              )}

              <button type="submit" style={{ padding: '0.75rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem' }}>
                {isSignUp ? "Register Worker Account" : "Access Assigned Works"}
              </button>
            </form>
          </div>
        ) : (
          
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ color: '#1e3a8a', margin: 0 }}>📋 Assigned Field Works: {DEPARTMENTS_LIST.find(d => d.id === selectedDept)?.label || selectedDept}</h2>
                <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '0.85rem' }}>Logged in as: <strong>{activeWorker.email}</strong></p>
              </div>
              <button onClick={handleLogout} style={{ padding: '0.5rem 1rem', backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', color: '#374151' }}>Sign Out</button>
            </div>

            <div ref={mapSectionRef} style={{ height: '260px', width: '100%', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--card-shadow)', zIndex: 1, border: '1px solid #e5e7eb' }}>
              <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <ChangeMapView center={mapCenter} />
                {assignedWorks.map((issue) => (
                  issue.location?.lat && (
                    <Marker key={issue._id} position={[issue.location.lat, issue.location.lng]}>
                      <Popup><div style={{ fontSize: '0.9rem' }}><strong>{issue.title}</strong><span className="badge" style={{ ...getStatusStyle(issue.status), marginLeft: '8px', display: 'inline-block', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75rem' }}>{issue.status}</span></div></Popup>
                    </Marker>
                  )
                ))}
              </MapContainer>
            </div>

            <div style={{ width: '100%', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: 'var(--card-shadow)', backgroundColor: 'white', marginBottom: '2rem', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', tableLayout: 'fixed' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f3f4f6', textAlign: 'left' }}>
                    <th style={{ padding: '1rem', width: '90px' }}>Photo</th>
                    <th style={{ padding: '1rem', width: '330px' }}>Task Requirements</th>
                    <th style={{ padding: '1rem', width: '130px' }}>Status</th>
                    <th style={{ padding: '1rem', width: '300px' }}>Worker Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedWorks.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>🎉 No active tasks assigned for this department. Great job!</td>
                    </tr>
                  ) : (
                    assignedWorks.map((issue) => (
                      <tr key={issue._id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem' }}>
                          {issue.imageUrl ? <img src={issue.imageUrl} alt="evidence" style={{ width: '70px', height: '55px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #e5e7eb', cursor: 'pointer' }} onClick={() => window.open(issue.imageUrl, '_blank')} /> : <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>No Image</span>}
                        </td>
                        
                        <td style={{ padding: '1rem', wordBreak: 'break-word', overflowWrap: 'anywhere', verticalAlign: 'top' }}>
                          <div style={{ fontSize: '0.75rem', color: '#4b5563', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px', backgroundColor: '#f3f4f6', padding: '2px 6px', borderRadius: '4px', width: 'fit-content' }}>
                            🆔 TASK ID: {issue.reportId || "N/A"}
                          </div>
                          <strong style={{ display: 'block', color: '#1f2937', fontSize: '1rem', marginBottom: '6px' }}>{issue.title}</strong>
                          <p style={{ margin: '0 0 8px 0', color: '#4b5563', fontSize: '0.9rem', lineHeight: '1.5', textAlign: 'justify' }}>{issue.description}</p>
                          <span onClick={() => issue.location?.lat && setMapCenter([issue.location.lat, issue.location.lng])} style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer', backgroundColor: '#ecfdf5', padding: '4px 8px', borderRadius: '4px' }}>📍 View Location Details</span>
                        </td>
                        
                        <td style={{ padding: '1rem' }}><span className="badge" style={{ ...getStatusStyle(issue.status), padding: '0.4rem 0.6rem', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.85rem' }}>{issue.status}</span></td>
                        
                       <td style={{ padding: '1rem' }}>
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    {/* WORKER START BUTTON */}
    {issue.status === 'Pending' && (
      <button onClick={() => handleWorkerProgress(issue._id)} style={{ padding: '0.5rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' }}>
        ⚙️ Start Work
      </button>
    )}
    
    {/* WORKER COMPLETION FORM */}
    {issue.status === 'In Progress' && !issue.resolutionText?.startsWith('WORKER_SUBMITTED|') && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        
        {/* REJECTION NOTICE WRAP FIX */}
        {issue.resolutionText?.startsWith('OFFICER_REJECTED|') && (
           <div style={{ 
             padding: '8px', 
             backgroundColor: '#fef2f2', 
             border: '1px solid #fecaca', 
             borderRadius: '4px', 
             color: '#dc2626', 
             fontSize: '0.8rem',
             wordBreak: 'break-word',
             overflowWrap: 'anywhere',
             whiteSpace: 'pre-wrap'
           }}>
             <strong>⚠️ Rejected by Officer:</strong><br/>
             {issue.resolutionText.split('|')[1]}
           </div>
        )}

        <form onSubmit={(e) => handleWorkerComplete(e, issue._id)} style={{ display: 'flex', flexDirection: 'column', gap: '6px', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <strong style={{ fontSize: '0.75rem', color: '#475569' }}>📸 Upload Completion Proof</strong>
          <input type="file" name="image" accept="image/*" required style={{ fontSize: '0.75rem', maxWidth: '100%' }} />
          
          <textarea 
            name="comment" 
            placeholder="Add work completion comment..." 
            required 
            style={{ 
              padding: '0.4rem', 
              borderRadius: '4px', 
              border: '1px solid #cbd5e1', 
              fontSize: '0.8rem', 
              width: '100%', 
              boxSizing: 'border-box',
              minHeight: '60px',
              resize: 'vertical'
            }} 
          />
          
          <button type="submit" disabled={isSubmittingLog === issue._id} style={{ padding: '0.5rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem', marginTop: '4px' }}>
            {isSubmittingLog === issue._id ? "Uploading..." : "✅ Submit as Completed"}
          </button>
        </form>
      </div>
    )}

    {/* WORKER PENDING NOTIFICATION */}
    {issue.status === 'In Progress' && issue.resolutionText?.startsWith('WORKER_SUBMITTED|') && (
      <div style={{ padding: '0.6rem', backgroundColor: '#fef9c3', color: '#a16207', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold', textAlign: 'center', border: '1px solid #fde047' }}>
        ⏳ Pending Admin Verification
      </div>
    )}
  </div>
</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default WorkerDashboard;