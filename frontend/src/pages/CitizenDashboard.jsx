import React, { useState, useEffect } from 'react';
import axios from 'axios';

function CitizenDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('All');
  const [citizenRealName, setCitizenRealName] = useState('Citizen User');
  
  const currentUserSession = localStorage.getItem('citizenUser') || '';

  const fetchCitizenIssues = async () => {
    if (!currentUserSession) return;
    try {
      const response = await axios.get(`http://localhost:5000/api/issues/my-reports/${currentUserSession}`);
      if (response.data.success) {
        setIssues(response.data.data);
      }
    } catch (error) {
      console.error("Failed fetching user public datastream:", error);
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
    if (currentUserSession) {
      // FIXED: Look for the new secure 'citizenProfile' key
      const storedAccount = localStorage.getItem('citizenProfile') || localStorage.getItem(`user_profile_${currentUserSession}`);
      if (storedAccount) {
        try {
          const parsed = JSON.parse(storedAccount);
          if (parsed.fullName) setCitizenRealName(parsed.fullName);
          if (parsed.name) setCitizenRealName(parsed.name); // Handles Google Login naming
        } catch (e) {
          console.error(e);
        }
      }
    }
    fetchCitizenIssues();
  }, [currentUserSession]);

  // NATIVE ACCIDENTALLY FILED DELETE HANDLER METHOD
  const handleDeleteIssue = async (issueId) => {
    const doubleCheck = window.confirm("Are you absolutely sure you want to permanently delete this grievance entry?");
    if (!doubleCheck) return;

    try {
      const response = await axios.delete(`http://localhost:5000/api/issues/delete/${issueId}`);
      if (response.data.success) {
        alert("🗑️ Grievance entry permanently removed from database records.");
        fetchCitizenIssues(); // Re-sync list view instantly
      }
    } catch (err) {
      console.error("Error deleting issue:", err);
      alert("❌ Server rejected removal or delete endpoint is unmapped.");
    }
  };

  const displayedIssues = filterCategory === 'All' 
    ? issues 
    : issues.filter(item => item.category === filterCategory);

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '5rem', fontFamily: 'system-ui, sans-serif' }}><h3>Loading Your Tracking Feed...</h3></div>;
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ color: '#1e3a8a', margin: '0 0 0.5rem 0', fontWeight: '800' }}>Your Filed Grievances Ledger</h2>
          <p style={{ color: '#6b7280', margin: 0, fontSize: '0.95rem' }}>
            Welcome back, <strong style={{ color: '#1e3a8a' }}>{citizenRealName}</strong> <span style={{ color: '#ccc', margin: '0 6px' }}>|</span> Account Partition: <strong>{currentUserSession}</strong>
          </p>
        </div>

        <div>
          <label style={{ marginRight: '0.5rem', fontWeight: 'bold' }}>Filter Domain:</label>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #ccc' }}>
            <option value="All">All Categories</option>
            <option value="Roads & Transport">Roads & Transport Department</option>
            <option value="Water Management">Water Management Department</option>
            <option value="Sanitation & Garbage">Sanitation & Garbage Department</option>
            <option value="Electricity & Streetlights">Electricity & Streetlights Department</option>
            <option value="Drainage">Drainage Department</option>
            <option value="Police">Police Department</option>
            <option value="Traffic">Traffic Department</option>
            <option value="Health">Health Department</option>
            <option value="Transport">Transport Department</option>
            <option value="Fire & Emergency">Fire & Emergency Department</option>
            <option value="Town Planning">Town Planning Department</option>
            <option value="Encroachment">Encroachment Department</option>
            <option value="Parks & Gardens">Parks & Gardens Department</option>
            <option value="Grievance">Grievance Department</option>
          </select>
        </div>
      </div>

      {displayedIssues.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#6b7280', padding: '4rem' }}>
          💡 You haven't filed any complaints under "{filterCategory}" from this account partition yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {displayedIssues.map((issue) => (
            <div key={issue._id} className="card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', padding: '1.5rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
              <div style={{ width: '120px', height: '90px', flexShrink: 0, borderRadius: '6px', overflow: 'hidden', border: '1px solid #e5e7eb', backgroundColor: '#f3f4f6' }}>
                {issue.imageUrl ? (
                  <img src={issue.imageUrl} alt="evidence" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '0.8rem' }}>No Photo</div>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0, overflowWrap: 'break-word', wordBreak: 'break-word' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  <h4 style={{ margin: 0, fontSize: '1.2rem', color: '#1f2937', fontWeight: 'bold' }}>{issue.title}</h4>
                  <span style={{ fontSize: '0.8rem', backgroundColor: '#eef2ff', color: '#4f46e5', padding: '0.2rem 0.6rem', borderRadius: '20px', fontWeight: 'bold' }}>
                    {issue.category}
                  </span>
                </div>
                <p style={{ margin: '0 0 0.75rem 0', color: '#4b5563', fontSize: '0.95rem', lineHeight: '1.5', textAlign: 'justify', whiteSpace: 'normal' }}>
                  {issue.description}
                </p>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: '#9ca3af' }}>
                  <span>📍 GPS: {issue.location?.lat ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'N/A'}</span>
                  <span>📅 Filed Date: {new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>

                {issue.status === 'Rejected' && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#fef2f2', borderRadius: '6px', border: '1px solid #fecaca', fontSize: '0.9rem', color: '#991b1b' }}>
                    <strong>🚫 Discarded / Rejected Information Notice:</strong>
                    <p style={{ margin: '4px 0 0 0', fontStyle: 'italic' }}>
                      {issue.resolutionText || 'This submission was rejected by the field officer as invalid, out-of-boundary, or duplicate data.'}
                    </p>
                  </div>
                )}

                {issue.status === 'Resolved' && issue.resolutionText && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#f0fdf4', borderRadius: '6px', border: '1px solid #bbf7d0', fontSize: '0.9rem' }}>
                    <strong style={{ color: '#166534', display: 'block', marginBottom: '4px' }}>Official Department Resolution Log:</strong>
                    <p style={{ margin: '0 0 6px 0', color: '#1e40af', fontStyle: 'italic' }}>"{issue.resolutionText}"</p>
                    {issue.resolutionImageUrl && (
                      <a href={issue.resolutionImageUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.85rem', color: '#2563eb', fontWeight: 'bold', textDecoration: 'none' }}>
                        View Resolution Proof Photo
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem', flexShrink: 0 }}>
                <span className="badge" style={{ padding: '0.4rem 0.8rem', fontWeight: 'bold', borderRadius: '4px', backgroundColor: issue.status === 'Resolved' ? '#dcfce7' : issue.status === 'In Progress' ? '#dbeafe' : issue.status === 'Rejected' ? '#ffeeec' : '#fef9c3', color: issue.status === 'Resolved' ? '#15803d' : issue.status === 'In Progress' ? '#1d4ed8' : issue.status === 'Rejected' ? '#ef4444' : '#a16207' }}>
                  {issue.status}
                </span>

                {/* CONDITIONAL FEATURE LOCKED BUTTON: Only triggers deletion if issue state is completely Pending */}
                {issue.status === 'Pending' ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteIssue(issue._id)}
                    style={{ padding: '0.35rem 0.75rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', boxShadow: '0 2px 4px rgba(239,68,68,0.2)' }}
                  >
                    🗑️ Delete Issue
                  </button>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontStyle: 'italic', backgroundColor: '#f3f4f6', padding: '3px 6px', borderRadius: '4px' }}>
                    🔒 Processing Locked
                  </span>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CitizenDashboard;