import React, { useState, useEffect } from 'react';

function Profile() {
  const [updating, setUpdating] = useState(false);
  const [accountKey, setAccountKey] = useState('');
  const [profile, setProfile] = useState({
    fullName: 'Citizen User',
    email: '',
    phone: '',
    gender: 'Prefer not to say',
    avatar: ''
  });

useEffect(() => {
    const currentCitizenId = localStorage.getItem('citizenUser') || '';
    setAccountKey(currentCitizenId);

    // FIXED: Now correctly reads from the new authentication system's global profile
    const storedAccountString = localStorage.getItem('citizenProfile') || localStorage.getItem(`user_profile_${currentCitizenId}`);
    
    if (storedAccountString) {
      try {
        const parsed = JSON.parse(storedAccountString);
        setProfile({
          fullName: parsed.fullName || parsed.name || 'Citizen User',
          email: parsed.email || (currentCitizenId.includes('@') ? currentCitizenId : ''),
          phone: parsed.phone || (!currentCitizenId.includes('@') ? currentCitizenId : ''),
          gender: parsed.gender || 'Prefer not to say',
          avatar: parsed.avatar || ''
        });
      } catch (e) {
        console.error("Error loading account profile state:", e);
      }
    }
  }, []);

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile(prev => ({ ...prev, avatar: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setUpdating(true);

    const updatedData = { 
      ...profile, 
      password: JSON.parse(localStorage.getItem(`user_profile_${accountKey}`))?.password || '' 
    };

    // Update both local storage components to ensure alignment across modules
    localStorage.setItem('citizenProfile', JSON.stringify(updatedData));
    localStorage.setItem(`user_profile_${accountKey}`, JSON.stringify(updatedData));

    alert("🎉 Civic Profile records synchronized successfully!");
    setUpdating(false);
    window.location.href = "/"; // Return home safely with synchronized states
  };

  return (
    <div style={{ width: '100%', maxWidth: '700px', margin: '2rem auto', padding: '0 1rem', boxSizing: 'border-box', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ padding: '2.5rem', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e5e7eb', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
        
        <h2 style={{ color: '#1e3a8a', margin: '0 0 1.5rem 0', fontWeight: '800' }}>
          👤 Manage My Citizen Profile
        </h2>
        <p style={{ margin: '0 0 2rem 0', color: '#6b7280', fontSize: '0.9rem', lineHeight: '1.4' }}>
          Complete your profile identity metrics below. Choose a real profile photo file, update your name or gender, and keep your contact details verified.
        </p>

        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Native photo selection element row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#f3f4f6', border: '2px solid #1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {profile.avatar ? (
                <img src={profile.avatar} alt="Avatar Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '2.5rem' }}>👤</span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.5rem', color: '#374151' }}>Upload Profile Image File</label>
              <input type="file" accept="image/*" onChange={handleImageFileChange} style={{ fontSize: '0.9rem', color: '#4b5563' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.4rem', color: '#374151' }}>Full Name (Registered)</label>
              <input type="text" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box', outline: 'none' }} required />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.4rem', color: '#374151' }}>Gender Identity</label>
              <select value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px', backgroundColor: '#ffffff', boxSizing: 'border-box' }}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.4rem', color: '#374151' }}>Email Coordinates</label>
              <input type="email" placeholder="e.g., citizen@example.com" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.4rem', color: '#374151' }}>Mobile Phone Line</label>
              <input type="text" placeholder="e.g., 9876543210" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>
          </div>

          <button type="submit" style={{ width: '100%', padding: '0.75rem', backgroundColor: '#1e3a8a', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem' }}>
            Save Profile Details
          </button>

        </form>
      </div>
    </div>
  );
}

export default Profile;