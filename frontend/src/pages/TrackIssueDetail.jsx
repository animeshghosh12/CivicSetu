import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function TrackIssueDetail() {
  const { reportId } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchTrackedRecord = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/issues/track/${reportId.toUpperCase()}`);
        if (res.data.success) {
          setIssue(res.data.data);
        }
      } catch (err) {
        setErrorMsg(err.response?.data?.message || "Grievance record code not found in our database system.");
      } finally {
        setLoading(false);
      }
    };
    fetchTrackedRecord();
  }, [reportId]);

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '6rem', fontFamily: 'system-ui' }}><h3>🔍 Querying CivicSetu Secure Ledgers...</h3></div>;
  }

  if (errorMsg) {
    return (
      <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center', fontFamily: 'system-ui' }} className="card">
        <h2 style={{ color: '#ef4444' }}>⚠️ Record Missing</h2>
        <p style={{ color: '#4b5563', margin: '1rem 0' }}>{errorMsg}</p>
        <Link to="/"><button className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>Return to Safety Portal</button></Link>
      </div>
    );
  }

  const steps = ['Pending', 'In Progress', issue.status === 'Rejected' ? 'Rejected' : 'Resolved'];
  const currentStepIndex = steps.indexOf(issue.status);

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', fontFamily: 'system-ui, sans-serif', padding: '0 1rem' }}>
      
      {/* HEADER ROW BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '2px solid #e5e7eb', paddingBottom: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', backgroundColor: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: '4px', fontWeight: 'bold' }}>OFFICIAL TRACKING NODE</span>
          <h2 style={{ color: '#1e3a8a', margin: '4px 0 0 0', fontWeight: '800' }}>Grievance Dossier: {issue.reportId}</h2>
        </div>
        <Link to="/"><button style={{ padding: '0.5rem 1.2rem', backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>← Go Back</button></Link>
      </div>

      {/* METRICS STEPPER BAR PANEL */}
      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '12px', boxShadow: 'var(--card-shadow)', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
        {steps.map((step, idx) => {
          const isPassed = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, zIndex: 2 }}>
              <div style={{ 
                width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem',
                backgroundColor: step === 'Rejected' && isCurrent ? '#fef2f2' : isPassed ? '#10b981' : '#f3f4f6',
                color: step === 'Rejected' && isCurrent ? '#ef4444' : isPassed ? 'white' : '#9ca3af',
                border: step === 'Rejected' && isCurrent ? '2px solid #ef4444' : isCurrent ? '2px solid #2563eb' : '2px solid #e5e7eb'
              }}>
                {step === 'Rejected' && isCurrent ? '✕' : isPassed ? '✓' : idx + 1}
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '8px', color: step === 'Rejected' && isCurrent ? '#ef4444' : isPassed ? '#111827' : '#9ca3af' }}>{step}</span>
            </div>
          );
        })}
        <div style={{ position: 'absolute', top: '52px', left: '10%', right: '10%', height: '3px', backgroundColor: '#e5e7eb', zIndex: 1 }} />
        <div style={{ position: 'absolute', top: '52px', left: '10%', width: `${currentStepIndex * 40}%`, height: '3px', backgroundColor: issue.status === 'Rejected' ? '#ef4444' : '#10b981', zIndex: 1, transition: 'width 0.4s ease' }} />
      </div>

      {/* DATA BLOCKS COMPONENT ROW SPLIT GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* LEFT COMPLAINT FILE INFORMATION METRICS SHEET */}
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '12px', boxShadow: 'var(--card-shadow)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: '#f3f4f6', color: '#4b5563', padding: '2px 6px', borderRadius: '4px' }}>{issue.category}</span>
            <h3 style={{ margin: '6px 0 0 0', color: '#1f2937', fontWeight: '700', fontSize: '1.4rem' }}>{issue.title}</h3>
          </div>

          <div>
            <strong style={{ display: 'block', color: '#4b5563', fontSize: '0.85rem', marginBottom: '4px' }}>CITIZEN INCIDENT DESCRIPTION:</strong>
            {/* FIXED WRAPPING LAYER: Applied explicit string auto-break parameters */}
            <p 
              style={{ 
                margin: 0, 
                color: '#111827', 
                backgroundColor: '#f9fafb', 
                padding: '1rem', 
                borderRadius: '8px', 
                fontSize: '0.95rem', 
                lineHeight: '1.5', 
                textAlign: 'justify',
                overflowWrap: 'break-word',
                wordBreak: 'break-word',
                whiteSpace: 'normal'
              }}
            >
              {issue.description}
            </p>
          </div>

          {issue.status === 'Rejected' && (
            // FIXED WRAPPING LAYER: Added line breaking enforcement for long rejection notices
            <div 
              style={{ 
                backgroundColor: '#fef2f2', 
                border: '1px solid #fecaca', 
                padding: '1rem', 
                borderRadius: '8px', 
                color: '#991b1b',
                overflowWrap: 'break-word',
                wordBreak: 'break-word',
                whiteSpace: 'normal'
              }}
            >
              <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: '2px' }}>🚫 Administrative Rejection Log Notice:</strong>
              <p style={{ margin: 0, fontSize: '0.9rem', fontStyle: 'italic' }}>"{issue.resolutionText || 'The information provided was reviewed and marked as out-of-bounds, invalid data, or a duplicate log.'}"</p>
            </div>
          )}

          {issue.status === 'Resolved' && (
            // FIXED WRAPPING LAYER: Added line breaking enforcement for long official resolution logs
            <div 
              style={{ 
                backgroundColor: '#f0fdf4', 
                border: '1px solid #bbf7d0', 
                padding: '1rem', 
                borderRadius: '8px', 
                color: '#166534',
                overflowWrap: 'break-word',
                wordBreak: 'break-word',
                whiteSpace: 'normal'
              }}
            >
              <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: '2px' }}>✅ Closed & Fixed Resolution Remarks:</strong>
              <p style={{ margin: 0, fontSize: '0.9rem', fontStyle: 'italic' }}>"{issue.resolutionText || 'The reported complaint has been fully inspected, resolved, and verified by our engineering field team.'}"</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '2rem', fontSize: '0.8rem', color: '#6b7280', borderTop: '1px solid #f3f4f6', paddingTop: '1rem' }}>
            <div>🗓️ Filed On: <strong>{new Date(issue.createdAt).toLocaleDateString()}</strong></div>
            <div>🔄 Last Updated: <strong>{new Date(issue.updatedAt || issue.createdAt).toLocaleDateString()}</strong></div>
          </div>
        </div>

        {/* RIGHT MEDIA EVIDENCES AND GEOLOCATION SUBGRID BLOCKS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* MAP TRACKER ANCHOR BLOCK */}
          <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '12px', boxShadow: 'var(--card-shadow)', border: '1px solid #e5e7eb' }}>
            <strong style={{ display: 'block', color: '#4b5563', fontSize: '0.8rem', marginBottom: '8px' }}>📍 INCIDENT TELEMETRY ANCHOR POSITION:</strong>
            <div style={{ height: '180px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
              {issue.location?.lat ? (
                <MapContainer center={[issue.location.lat, issue.location.lng]} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[issue.location.lat, issue.location.lng]}>
                    <Popup><strong>Incident Block Location Anchor</strong></Popup>
                  </Marker>
                </MapContainer>
              ) : <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6', color: '#9ca3af' }}>No Tracking Location Logs Attached</div>}
            </div>
          </div>

          {/* VISUAL FILE EVIDENCES SPLIT SCREEN */}
          <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '12px', boxShadow: 'var(--card-shadow)', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <strong style={{ display: 'block', color: '#4b5563', fontSize: '0.8rem', marginBottom: '6px' }}>📸 CITIZEN SUBMITTED EVIDENCE PHOTO:</strong>
              {issue.imageUrl ? (
                <img src={issue.imageUrl} alt="Before" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer', border: '1px solid #e5e7eb' }} onClick={() => window.open(issue.imageUrl, '_blank')} />
              ) : <div style={{ backgroundColor: '#f3f4f6', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', borderRadius: '6px', fontSize: '0.85rem' }}>No initial photo uploaded</div>}
            </div>

            {issue.status === 'Resolved' && issue.resolutionImageUrl && (
              <div>
                <strong style={{ display: 'block', color: '#166534', fontSize: '0.8rem', marginBottom: '6px' }}>🛠️ DEPARTMENT WORK CLOSURE PROOF:</strong>
                <img src={issue.resolutionImageUrl} alt="After" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer', border: '1px solid #bbf7d0' }} onClick={() => window.open(issue.resolutionImageUrl, '_blank')} />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default TrackIssueDetail;