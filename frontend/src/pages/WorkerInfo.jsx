import React, { useState, useEffect } from 'react';

function WorkerInfo({ onBack }) {
  const [teams, setTeams] = useState(() => JSON.parse(localStorage.getItem('worker_hierarchy_data')) || []);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState({ type: '', teamId: null, entityId: null });
  const [formData, setFormData] = useState({ name: '', email: '', mobile: '', gender: 'Male', marital: 'Single', address: '' });

  useEffect(() => {
    localStorage.setItem('worker_hierarchy_data', JSON.stringify(teams));
  }, [teams]);

  const generateId = () => Math.floor(100000 + Math.random() * 900000).toString();

  // Unified Button Style
  const btnStyle = (bg, textColor = 'white') => ({
    padding: '8px 16px',
    cursor: 'pointer',
    backgroundColor: bg,
    color: textColor,
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '0.8rem'
  });

  const openForm = (type, teamId, entity = null) => {
    setFormMode({ type, teamId, entityId: entity?.id || null });
    setFormData(entity || { name: '', email: '', mobile: '', gender: 'Male', marital: 'Single', address: '' });
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const { type, teamId, entityId } = formMode;
    if (type === 'leader') {
      setTeams(teams.map(t => t.id === teamId ? { ...t, leader: { ...formData, id: entityId || generateId() } } : t));
    } else if (type === 'worker') {
      if (entityId) {
        setTeams(teams.map(t => t.id === teamId ? { ...t, workers: t.workers.map(w => w.id === entityId ? { ...formData, id: entityId } : w) } : t));
      } else {
        setTeams(teams.map(t => t.id === teamId ? { ...t, workers: [...t.workers, { ...formData, id: generateId() }] } : t));
      }
    }
    setIsFormOpen(false);
  };

  const deleteWorker = (teamId, workerId) => {
    if(window.confirm("Delete this worker?"))
      setTeams(teams.map(t => t.id === teamId ? { ...t, workers: t.workers.filter(w => w.id !== workerId) } : t));
  };

  const deleteTeam = (teamId) => {
    if(window.confirm("Delete entire team?")) setTeams(teams.filter(t => t.id !== teamId));
  };

  const labelStyle = { display: 'block', fontWeight: 'bold', fontSize: '0.8rem', marginBottom: '4px', color: '#374151' };
  const inputStyle = { width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', boxSizing: 'border-box' };
  const cellStyle = { padding: '10px', wordBreak: 'break-word', overflowWrap: 'break-word', verticalAlign: 'top', borderBottom: '1px solid #eee' };

  return (
    <div className="card" style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#1e3a8a' }}>Worker & Team Information</h2>
        <button onClick={onBack} style={btnStyle('#6b7280')}>Back to Dashboard</button>
      </div>
      
      <button onClick={() => { const name = prompt("Team Name:"); if(name) setTeams([...teams, { id: Date.now().toString(), teamName: name, leader: null, workers: [] }]); }} style={btnStyle('#3b82f6')}>+ Create New Team</button>

      {teams.map(team => (
        <div key={team.id} style={{ marginBottom: '2rem', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem', backgroundColor: '#fafafa' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Team: {team.teamName}</h3>
            <button onClick={() => deleteTeam(team.id)} style={btnStyle('#ef4444')}>Delete Team</button>
          </div>

          {isFormOpen && formMode.teamId === team.id && (
            <div style={{ padding: '1.5rem', background: '#fff', borderRadius: '8px', marginBottom: '1rem', border: '2px solid #3b82f6' }}>
              <h4 style={{ margin: '0 0 1rem 0' }}>{formMode.entityId ? 'Edit' : 'Add'} {formMode.type === 'leader' ? 'Team Leader' : 'Worker'}</h4>
              <form onSubmit={handleFormSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div><label style={labelStyle}>Name</label><input required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={inputStyle} /></div>
                <div><label style={labelStyle}>Email</label><input required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={inputStyle} /></div>
                <div><label style={labelStyle}>Mobile No</label><input required value={formData.mobile} onChange={(e) => setFormData({...formData, mobile: e.target.value})} style={inputStyle} /></div>
                <div><label style={labelStyle}>Gender</label>
                  <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} style={inputStyle}>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div><label style={labelStyle}>Marital Status</label>
                  <select value={formData.marital} onChange={(e) => setFormData({...formData, marital: e.target.value})} style={inputStyle}>
                    <option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option>
                  </select>
                </div>
                <div><label style={labelStyle}>Full Address</label><input required value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} style={inputStyle} /></div>
                <div style={{ gridColumn: '1/-1', display: 'flex', gap: '10px' }}>
                    <button type="submit" style={btnStyle('#10b981')}>Save</button>
                    <button type="button" onClick={() => setIsFormOpen(false)} style={btnStyle('#6b7280')}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div style={{ margin: '1rem 0', padding: '1rem', background: '#eef2ff', borderRadius: '6px', border: '1px solid #c7d2fe' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <strong style={{ fontSize: '1.1rem' }}>Team Leader: {team.leader ? team.leader.name : "Not Assigned"}</strong>
                <button onClick={() => openForm('leader', team.id, team.leader)} style={btnStyle('#4f46e5')}>{team.leader ? "Edit Leader" : "Assign Leader"}</button>
            </div>
            {team.leader && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '0.85rem' }}>
                    <span><strong>ID:</strong> {team.leader.id}</span>
                    <span><strong>Name:</strong> {team.leader.name}</span>
                    <span><strong>Email:</strong> {team.leader.email}</span>
                    <span><strong>Mobile:</strong> {team.leader.mobile}</span>
                    <span><strong>Gender:</strong> {team.leader.gender}</span>
                    <span><strong>Status:</strong> {team.leader.marital}</span>
                    <span><strong>Address:</strong> {team.leader.address}</span>
                </div>
            )}
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h4 style={{ margin: 0 }}>Team Members</h4>
                <button onClick={() => openForm('worker', team.id)} style={btnStyle('#3b82f6')}>+ Add Worker</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                    <tr style={{ textAlign: 'left', backgroundColor: '#f3f4f6' }}>
                    <th style={{ padding: '10px' }}>ID</th><th style={{ padding: '10px' }}>Name</th><th style={{ padding: '10px' }}>Email</th>
                    <th style={{ padding: '10px' }}>Mobile</th><th style={{ padding: '10px' }}>Gender</th><th style={{ padding: '10px' }}>Status</th>
                    <th style={{ padding: '10px' }}>Address</th><th style={{ padding: '10px' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {team.workers.map(w => (
                    <tr key={w.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={cellStyle}>{w.id}</td>
                        <td style={cellStyle}>{w.name}</td>
                        <td style={cellStyle}>{w.email}</td>
                        <td style={cellStyle}>{w.mobile}</td>
                        <td style={cellStyle}>{w.gender}</td>
                        <td style={cellStyle}>{w.marital}</td>
                        <td style={cellStyle}>{w.address}</td>
                        <td style={cellStyle}>
                        <button onClick={() => openForm('worker', team.id, w)} style={{ ...btnStyle('#4f46e5'), marginRight: '5px' }}>Edit</button>
                        <button onClick={() => deleteWorker(team.id, w.id)} style={btnStyle('#ef4444')}>Delete</button>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default WorkerInfo;