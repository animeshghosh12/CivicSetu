import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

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

function ResolutionActionCell({ issue, onResolutionSuccess }) {
  const [resText, setResText] = useState('');
  const [resImg, setResImg] = useState(null);
  const [isSubmittingLog, setIsSubmittingLog] = useState(false);
  const [officerNote, setOfficerNote] = useState(''); 

  const handleUpdateStatus = async (targetStatus) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/update-status/${issue._id}`, { status: targetStatus });
      if (res.data.success) onResolutionSuccess();
    } catch (err) {
      console.error(err);
      alert(`❌ Failed to change status to ${targetStatus}.`);
    }
  };

  const handleRejectIssue = async () => {
    const reason = window.prompt("⚠️ Specify the reason for discarding/rejecting this complaint information:");
    if (reason === null) return; 
    if (!reason.trim()) return alert("A valid explanation note is required to reject submissions.");

    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/resolve-issue/${issue._id}`, { status: "Rejected", resolutionText: reason });
      if (res.data.success) {
        alert("🚫 Issue rejected and removed from current operational workflows successfully.");
        onResolutionSuccess();
      }
    } catch (err) {
      console.error(err);
      alert("❌ Network rejected status conversion update.");
    }
  };

  const submitResolution = async (e) => {
    e.preventDefault();
    if (!resText) return alert("Please fill out resolution remarks.");
    setIsSubmittingLog(true);

    const recordData = new FormData();
    recordData.append('resolutionText', resText);
    recordData.append('status', 'Resolved'); 
    if (resImg) recordData.append('resolutionImage', resImg);

    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/resolve-issue/${issue._id}`, recordData, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data.success) {
        alert("🎉 Complaint flagged as Resolved and Closed successfully!");
        onResolutionSuccess(); 
      }
    } catch (err) {
      console.error(err);
      alert("❌ Failed to send resolution data.");
    } finally {
      setIsSubmittingLog(false);
    }
  };

  const isWorkerSubmitted = issue.status === 'In Progress' && issue.resolutionText?.startsWith('WORKER_SUBMITTED|');

  const verifyWorkerReport = async () => {
    if (!officerNote.trim()) return alert("Please write an official log note before verifying.");
    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/resolve-issue/${issue._id}`, { 
         status: 'Resolved', 
         resolutionText: officerNote 
      });
      if (res.data.success) {
        alert("✅ Issue officially marked as Resolved and sent to the Citizen.");
        onResolutionSuccess();
      }
    } catch(err) {
      alert("❌ Failed to verify report.");
    }
  };

  const rejectWorkerReport = async () => {
    if (!officerNote.trim()) return alert("Please provide a reason for rejection so the worker knows what to fix.");
    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/resolve-issue/${issue._id}`, { 
         status: 'In Progress', 
         resolutionText: 'OFFICER_REJECTED|' + officerNote 
      });
      if (res.data.success) {
        alert("⚠️ Worker report rejected. Sent back for rework.");
        onResolutionSuccess();
      }
    } catch(err) {
      alert("❌ Failed to reject report.");
    }
  };

  if (issue.status === 'Resolved') {
    return (
      <div style={{ backgroundColor: '#f0fdf4', padding: '0.75rem', borderRadius: '6px', border: '1px solid #bbf7d0', overflowWrap: 'anywhere', wordBreak: 'break-word', whiteSpace: 'normal' }}>
        <p style={{ margin: '0 0 6px 0', fontSize: '0.85rem', color: '#166534' }}><strong>Log Note:</strong> {issue.resolutionText}</p>
        {issue.resolutionImageUrl && <a href={issue.resolutionImageUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: '#2563eb', fontWeight: 'bold', textDecoration: 'none' }}>View Resolution Proof Photo</a>}
      </div>
    );
  }

  if (issue.status === 'Rejected') {
    return (
      <div style={{ backgroundColor: '#fef2f2', padding: '0.75rem', borderRadius: '6px', border: '1px solid #fecaca', color: '#dc2626', fontSize: '0.85rem', overflowWrap: 'anywhere', wordBreak: 'break-word', whiteSpace: 'normal', maxWidth: '260px' }}>
        <strong>Rejected Reason:</strong> "{issue.resolutionText || 'Invalid Information'}"
      </div>
    );
  }

  if (isWorkerSubmitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }}>
        
        {/* WORKER REPORT DISPLAY WITH STRICT WRAP FIX */}
        <div style={{ padding: '8px', backgroundColor: '#f0fdf4', border: '1px dashed #10b981', borderRadius: '6px', marginBottom: '4px' }}>
           <strong style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#065f46', fontSize: '0.75rem', marginBottom: '6px' }}>
             👷 WORKER COMPLETION REPORT
           </strong>
           <p style={{ 
             margin: '0 0 8px 0', 
             fontSize: '0.85rem', 
             color: '#065f46', 
             fontStyle: 'italic', 
             backgroundColor: '#d1fae5', 
             padding: '6px', 
             borderRadius: '4px',
             wordBreak: 'break-word',     // Force breaks on long strings
             overflowWrap: 'anywhere',   // Prevents container overflow
             whiteSpace: 'pre-wrap'      // Preserves manual line breaks
           }}>
             "{issue.resolutionText.split('|')[1]}"
           </p>
           {issue.resolutionImageUrl && (
              <img 
                src={issue.resolutionImageUrl} 
                alt="Worker Proof" 
                style={{ width: '100%', maxHeight: '110px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #bbf7d0', cursor: 'pointer' }} 
                onClick={() => window.open(issue.resolutionImageUrl, '_blank')} 
              />
           )}
        </div>

        <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 'bold', textAlign: 'center', marginTop: '4px' }}>OFFICER VERIFICATION LOG</span>
        
        <textarea 
          placeholder="Enter log note for Citizen (if resolving) or Worker (if rejecting)..." 
          value={officerNote} 
          onChange={(e) => setOfficerNote(e.target.value)} 
          style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', resize: 'vertical', minHeight: '60px', boxSizing: 'border-box' }}
        />

        <button type="button" onClick={verifyWorkerReport} style={{ padding: '0.6rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', boxShadow: '0 2px 4px rgba(16,185,129,0.2)' }}>
          ✅ Verify & Resolve Issue
        </button>
        <button type="button" onClick={rejectWorkerReport} style={{ padding: '0.5rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem' }}>
          ❌ Reject (Send Back to Worker)
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', gap: '6px' }}>
        {issue.status === 'Pending' ? (
          <button type="button" onClick={() => handleUpdateStatus('In Progress')} style={{ flex: 1, padding: '0.4rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem' }}>⚙️ Process</button>
        ) : issue.status === 'In Progress' ? (
          <button type="button" onClick={() => handleUpdateStatus('Pending')} style={{ flex: 1, padding: '0.4rem', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem' }}>↩️ Revert</button>
        ) : null}
        <button type="button" onClick={handleRejectIssue} style={{ flex: 1, padding: '0.4rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem' }}>🚫 Reject</button>
      </div>

      <form onSubmit={submitResolution} style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid #e5e7eb', paddingTop: '8px' }}>
        <input type="text" placeholder="Type final closure logs..." value={resText} onChange={(e) => setResText(e.target.value)} style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '0.85rem', boxSizing: 'border-box', width: '100%' }} required />
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <input type="file" accept="image/*" onChange={(e) => setResImg(e.target.files[0])} style={{ fontSize: '0.75rem', maxWidth: '120px' }} />
          <button type="submit" className="btn btn-success" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', marginLeft: 'auto' }} disabled={isSubmittingLog}>{isSubmittingLog ? "Saving..." : "Resolve ✅"}</button>
        </div>
      </form>
    </div>
  );
}

function AdminDashboard() {
  const [isMasterLoggedIn, setIsMasterLoggedIn] = useState(() => localStorage.getItem('isMasterLoggedIn') === 'true');
  const [selectedDept, setSelectedDept] = useState(() => localStorage.getItem('selectedDept') || null);
  const [isDeptUnlocked, setIsDeptUnlocked] = useState(() => localStorage.getItem('isDeptUnlocked') === 'true');
  const [deptEmail, setDeptEmail] = useState('');
  const [deptPassword, setDeptPassword] = useState('');

  const [allIssues, setAllIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([22.5726, 88.4319]);
  const [hoveredButton, setHoveredButton] = useState(null); 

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

  useEffect(() => {
    localStorage.setItem('isMasterLoggedIn', isMasterLoggedIn);
    localStorage.setItem('selectedDept', selectedDept || '');
    localStorage.setItem('isDeptUnlocked', isDeptUnlocked);
  }, [isMasterLoggedIn, selectedDept, isDeptUnlocked]);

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

  const handleDeptLogin = (e) => {
    e.preventDefault();
    if (!selectedDept) return;
    
    const targetCreds = {
      "Roads & Transport": { email: "roads@civic.gov", password: "roads@123" },
      "Water Management": { email: "water@civic.gov", password: "water@123" },
      "Sanitation & Garbage": { email: "sanitation@civic.gov", password: "sanitation@123" },
      "Electricity & Streetlights": { email: "electricity@civic.gov", password: "electricity@123" },
      "Drainage": { email: "drainage@civic.gov", password: "drainage@123" },
      "Police": { email: "police@civic.gov", password: "police@123" },
      "Traffic": { email: "traffic@civic.gov", password: "traffic@123" },
      "Health": { email: "health@civic.gov", password: "health@123" },
      "Transport": { email: "transport@civic.gov", password: "transport@123" },
      "Fire & Emergency": { email: "fire@civic.gov", password: "fire@123" },
      "Town Planning": { email: "town@civic.gov", password: "town@123" },
      "Encroachment": { email: "encroachment@civic.gov", password: "encroachment@123" },
      "Parks & Gardens": { email: "parks@civic.gov", password: "parks@123" },
      "Grievance": { email: "grievance@civic.gov", password: "grievance@123" }
    }[selectedDept];

    if (deptEmail === targetCreds?.email && deptPassword === targetCreds?.password) {
      setIsDeptUnlocked(true);
      setDeptEmail('');
      setDeptPassword('');
    } else {
      alert(`❌ Invalid credentials for the ${selectedDept} Department.`);
    }
  };

  const handleDeptSwitch = (deptId) => {
    setSelectedDept(deptId);
    setIsDeptUnlocked(false); 
    localStorage.setItem('isDeptUnlocked', 'false');
  };

  const handleLogout = () => {
    setIsMasterLoggedIn(false);
    setSelectedDept(null);
    setIsDeptUnlocked(false);
    localStorage.removeItem('isMasterLoggedIn');
    localStorage.removeItem('selectedDept');
    localStorage.removeItem('isDeptUnlocked');
  };

  const filteredIssues = allIssues.filter(issue => issue.category === selectedDept);

  useEffect(() => {
    if (filteredIssues.length > 0 && filteredIssues[0].location?.lat) {
      setMapCenter([filteredIssues[0].location.lat, filteredIssues[0].location.lng]);
    }
  }, [selectedDept, isDeptUnlocked, allIssues]);

  const handleFocusViewport = (lat, lng) => {
    setMapCenter([lat, lng]);
    if (mapSectionRef.current) mapSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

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
        <button type="button" onClick={handleLogout} style={{ backgroundColor: '#ef4444', color: 'white', width: '100%', marginBottom: '1.5rem', padding: '0.75rem', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
          Exit System
        </button>
        <h3 style={{ color: '#1e3a8a', margin: '0 0 1rem 0', borderBottom: '2px solid #f3f4f6', paddingBottom: '0.5rem' }}>Departments</h3>
        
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
                  backgroundColor: selectedDept === dept.id ? '#2563eb' : '#f3f4f6', color: selectedDept === dept.id ? 'white' : '#1f2937', marginBottom: '0.5rem', fontFamily: 'inherit',
                  display: 'block', transform: hoveredButton === dept.id ? 'scale(1.02)' : 'scale(1)', boxShadow: hoveredButton === dept.id ? '0 4px 12px rgba(0,0,0,0.06)' : 'none',
                  transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s, color 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>🏢 {dept.label}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* CORE WORKSPACE AREA */}
      <div style={{ flex: 1, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
        {!selectedDept ? (
          <div className="card" style={{ textAlign: 'center', paddingTop: '5rem', height: '100%' }}>
            <h2 style={{ color: '#6b7280' }}>← Please select a department from the sidebar to view localized issue lists.</h2>
          </div>
        ) : !isDeptUnlocked ? (
          <div className="card" style={{ maxWidth: '450px', margin: '4rem auto', width: '100%' }}>
            <h3 style={{ color: '#1e3a8a', margin: '0 0 0.5rem 0' }}>🔐 {DEPARTMENTS_LIST.find(d => d.id === selectedDept)?.label || selectedDept} Sign-In</h3>
            <form onSubmit={handleDeptLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div><label style={{ display: 'block', marginBottom: '0.3rem' }}>Departmental Email</label><input type="email" placeholder="department@civic.gov" value={deptEmail} onChange={(e) => setDeptEmail(e.target.value)} style={{ width: '100%', padding: '0.5rem' }} required /></div>
              <div><label style={{ display: 'block', marginBottom: '0.3rem' }}>Secure Password</label><input type="password" placeholder="••••••••" value={deptPassword} onChange={(e) => setDeptPassword(e.target.value)} style={{ width: '100%', padding: '0.5rem' }} required /></div>
              <button type="submit" className="btn btn-primary">Unlock Branch Records</button>
            </form>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ color: '#1e3a8a', margin: 0 }}>📋 Action Center: {DEPARTMENTS_LIST.find(d => d.id === selectedDept)?.label || selectedDept} Queue</h2>
              <span className="badge badge-resolved" style={{ padding: '0.5rem 1rem' }}>Access Active</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
              <div className="card" style={{ backgroundColor: '#f3f4f6', textAlign: 'center', padding: '0.75rem' }}><h4 style={{ margin: '0 0 0.25rem 0', color: '#1f2937' }}>{filteredIssues.length}</h4><p style={{ color: '#4b5563', margin: 0, fontSize: '0.8rem', fontWeight: 'bold' }}>Total</p></div>
              <div className="card" style={{ backgroundColor: '#fef2f2', textAlign: 'center', padding: '0.75rem' }}><h4 style={{ margin: '0 0 0.25rem 0', color: '#dc2626' }}>{filteredIssues.filter(i => i.status === 'Pending').length}</h4><p style={{ color: '#991b1b', margin: 0, fontSize: '0.8rem', fontWeight: 'bold' }}>Pending</p></div>
              <div className="card" style={{ backgroundColor: '#fffbeb', textAlign: 'center', padding: '0.75rem' }}><h4 style={{ margin: '0 0 0.25rem 0', color: '#d97706' }}>{filteredIssues.filter(i => i.status === 'In Progress').length}</h4><p style={{ color: '#92400e', margin: 0, fontSize: '0.8rem', fontWeight: 'bold' }}>In Progress</p></div>
              <div className="card" style={{ backgroundColor: '#f0fdf4', textAlign: 'center', padding: '0.75rem', border: '1px solid #bbf7d0' }}><h4 style={{ margin: '0 0 0.25rem 0', color: '#16a34a' }}>{filteredIssues.filter(i => i.status === 'Resolved').length}</h4><p style={{ color: '#166534', margin: 0, fontSize: '0.8rem', fontWeight: 'bold' }}>Resolved</p></div>
              <div className="card" style={{ backgroundColor: '#fef2f2', textAlign: 'center', padding: '0.75rem', border: '1px solid #fecaca' }}><h4 style={{ margin: '0 0 0.25rem 0', color: '#ef4444' }}>{filteredIssues.filter(i => i.status === 'Rejected').length}</h4><p style={{ color: '#991b1b', margin: 0, fontSize: '0.8rem', fontWeight: 'bold' }}>Rejected</p></div>
            </div>

            <div ref={mapSectionRef} style={{ height: '260px', width: '100%', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--card-shadow)', zIndex: 1, border: '1px solid #e5e7eb' }}>
              <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <ChangeMapView center={mapCenter} />
                {filteredIssues.map((issue) => (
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
                    <th style={{ padding: '1rem', width: '180px' }}>User Details</th> 
                    <th style={{ padding: '1rem', width: '300px' }}>Issue Details</th>
                    <th style={{ padding: '1rem', width: '110px' }}>Status</th>
                    <th style={{ padding: '1rem', width: '300px' }}>Actions Form</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue) => {
                    const citizenUserStr = issue.citizenUser || ""; 
                    let citizenRealName = citizenUserStr.includes('@') ? citizenUserStr.split('@')[0].toUpperCase() : "Citizen User";

                    const storedProfileString = localStorage.getItem(`user_profile_${citizenUserStr}`) || 
                      (localStorage.getItem('citizenUser') === citizenUserStr ? localStorage.getItem('citizenProfile') : null);

                    if (storedProfileString) {
                      try {
                        const parsedProfile = JSON.parse(storedProfileString);
                        if (parsedProfile.fullName) citizenRealName = parsedProfile.fullName;
                        if (parsedProfile.name) citizenRealName = parsedProfile.name;
                      } catch (err) { console.error(err); }
                    }

                    return (
                      <tr key={issue._id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem' }}>
                          {issue.imageUrl ? <img src={issue.imageUrl} alt="evidence" style={{ width: '70px', height: '55px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #e5e7eb', cursor: 'pointer' }} onClick={() => window.open(issue.imageUrl, '_blank')} /> : <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>No Image</span>}
                        </td>
                        <td style={{ padding: '1rem', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '1.2rem' }}>👤</span>
                              <div>
                                <strong style={{ display: 'block', fontSize: '0.95rem', color: '#111827', fontWeight: 'bold' }}>{citizenRealName}</strong>
                                <span style={{ fontSize: '0.75rem', color: '#6b7280', display: 'block', marginTop: '1px' }}>{citizenUserStr || 'Anonymous'}</span>
                              </div>
                            </div>
                            {citizenUserStr.includes('@') ? <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${citizenUserStr}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: '#2563eb', textDecoration: 'none', backgroundColor: '#eff6ff', padding: '5px 8px', borderRadius: '4px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px', width: 'fit-content', border: '1px solid #dbeafe' }}>✉️ Email</a> : <a href={`tel:${citizenUserStr}`} style={{ fontSize: '0.8rem', color: '#16a34a', textDecoration: 'none', backgroundColor: '#f0fdf4', padding: '5px 8px', borderRadius: '4px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px', width: 'fit-content', border: '1px solid #bbf7d0' }}>📞 Call</a>}
                          </div>
                        </td>
                        
                        <td style={{ padding: '1rem', wordBreak: 'break-word', overflowWrap: 'anywhere', verticalAlign: 'top' }}>
                          <div style={{ fontSize: '0.75rem', color: '#4b5563', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px', backgroundColor: '#f3f4f6', padding: '2px 6px', borderRadius: '4px', width: 'fit-content' }}>
                            🆔 ID: {issue.reportId || "N/A"}
                          </div>
                          <strong style={{ display: 'block', color: '#1f2937', fontSize: '1rem', marginBottom: '6px' }}>{issue.title}</strong>
                          <p style={{ margin: '0 0 8px 0', color: '#4b5563', fontSize: '0.9rem', lineHeight: '1.5', textAlign: 'justify' }}>{issue.description}</p>
                          <span onClick={() => issue.location?.lat && handleFocusViewport(issue.location.lat, issue.location.lng)} style={{ fontSize: '0.8rem', color: '#2563eb', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer', backgroundColor: '#f0f6ff', padding: '4px 8px', borderRadius: '4px' }}>📍 Focus Map View</span>
                        </td>
                        
                        <td style={{ padding: '1rem' }}><span className="badge" style={{ ...getStatusStyle(issue.status), padding: '0.4rem 0.6rem', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.85rem' }}>{issue.status}</span></td>
                        <td style={{ padding: '1rem' }}><ResolutionActionCell issue={issue} onResolutionSuccess={fetchIssues} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;