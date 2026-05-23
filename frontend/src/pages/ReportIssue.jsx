import React, { useState } from 'react';
import axios from 'axios';

function ReportIssue() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Roads & Transport');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [location, setLocation] = useState({ lat: 22.5726, lng: 88.4319 }); 
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFetchGPS = () => {
    if (!navigator.geolocation) return alert("Geolocation service unavailable in this browser environment.");
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLocating(false);
        alert(`🎯 GPS Coordinates pinned successfully: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      },
      (err) => {
        console.error(err);
        setIsLocating(false);
        alert("⚠️ Unable to extract clean telemetry tracking data. Using regional defaults.");
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) return alert("Please complete all required entries.");
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('description', description);
    formData.append('lat', location.lat);
    formData.append('lng', location.lng);

    const currentCitizen = localStorage.getItem('citizenUser') || 'anonymous_user';
    formData.append('citizenUser', currentCitizen);

    // FIXED: Now extracts BOTH email and phone number from the profile to send to backend
    const profileString = localStorage.getItem(`user_profile_${currentCitizen}`);
    if (profileString) {
      try {
        const parsedProfile = JSON.parse(profileString);
        if (parsedProfile.email) formData.append('alternateEmail', parsedProfile.email);
        if (parsedProfile.phone) formData.append('contactPhone', parsedProfile.phone);
      } catch (err) {
        console.error("Failed to parse user profile structural metadata", err);
      }
    }

    if (imageFile) formData.append('image', imageFile);

    try {
      const res = await axios.post('http://localhost:5000/api/issues/report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        alert("🎉 Civic issue logged into CivicSetu database systems successfully!");
        setTitle('');
        setDescription('');
        setImageFile(null);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Failed to upload complaint data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const guidanceData = [
    {
      title: "Roads & Transport Department",
      desc: "Handles large deep potholes, asphalt surface cracks, damaged divider blocks, missing lane markings, and broken public footpath tiles.",
      border: "#3b82f6",
      imgs: [
        "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1621230182908-f83a8f602a45?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Water Management Department",
      desc: "Responsible for fixing main underground supply pipeline leaks, broken public water valves, dirty or contaminated water supply, and water line disruptions.",
      border: "#06b6d4",
      imgs: [
        "https://images.unsplash.com/photo-1542013936693-8848e5744431?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1617155093730-a8bf47be792d?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Sanitation & Garbage Department",
      desc: "Manages public garbage container overflows, open rotting dump heaps, dead animal removal, and non-clearance of local community street trash.",
      border: "#10b981",
      imgs: [
        "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1605647540924-852290f6b0d5?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Electricity & Streetlights Department",
      desc: "Resolves non-functioning neighborhood streetlights, flickering post lanterns, dark public patches, dangling high-voltage lines, and exposed roadside service panels.",
      border: "#f59e0b",
      imgs: [
        "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1542931287-023b922fa89b?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1524222717473-730000096953?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Drainage Department",
      desc: "Clears gutter blockages, overflowing sewer covers, broken stormwater grates, and seasonal waterlogging caused by drain malfunctions.",
      border: "#6b7280",
      imgs: [
        "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1563906267088-b029e7101114?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1584467541268-b040f83be3fd?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Police Department",
      desc: "Deals with neighborhood safety threats, suspicious public activities, public loitering, petty theft tracking, and reporting anti-social behaviors.",
      border: "#ef4444",
      imgs: [
        "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1566908829749-0105b38f8cf9?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Traffic Department",
      desc: "Maintains broken intersection signals, digital timers, confusing direction signage, and handles chronic double-parking or parking rule violations.",
      border: "#ec4899",
      imgs: [
        "https://images.unsplash.com/photo-1510906594845-bc082582c8cc?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1611175691986-e898bf0d8b02?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1494515843197-d5117c8979b5?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Health Department",
      desc: "Addresses mosquito or pest breeding vectors, public sanitation biological risks, unhygienic local market stalls, and medical safety breaches.",
      border: "#8b5cf6",
      imgs: [
        "https://images.unsplash.com/photo-1584036561566-baf241830990?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1526256262350-7da7584cf5eb?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Transport Department",
      desc: "Handles damaged public bus terminals, missing passenger shelter roofs, missing timetable charts, and state transit safety issues.",
      border: "#3b82f6",
      imgs: [
        "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1464219222984-216ebffaaf85?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Fire & Emergency Department",
      desc: "Monitors damaged local emergency hydrants, blocked commercial fire escapes, dangerous building fire code violations, and structural fire threats.",
      border: "#ef4444",
      imgs: [
        "https://images.unsplash.com/photo-1600697395593-e9dc66797b43?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1562813733-b31f71025d54?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Town Planning Department",
      desc: "Investigates unauthorized structural building modifications, illegal zoning alterations, architectural blueprint violations, and structural safety concerns.",
      border: "#14b8a6",
      imgs: [
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Encroachment Department",
      desc: "Removes illegal structural additions on public footpaths, unauthorized commercial shops blocking active roads, and illegal private boundary extensions.",
      border: "#f43f5e",
      imgs: [
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1606298246186-08868ab77562?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Parks & Gardens Department",
      desc: "Maintains wild overhanging trees, broken swings or benches in community parks, unmaintained grass lawns, and walking track repairs.",
      border: "#22c55e",
      imgs: [
        "https://images.unsplash.com/photo-1580137189272-c9379f8864fd?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=150&q=80"
      ]
    },
    {
      title: "Grievance Department",
      desc: "Your default selection for general municipal issues, portal experience concerns, official misbehaviors, or unique items that don't fit standard tags.",
      border: "#6b7280",
      imgs: [
        "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=150&q=80",
        "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=150&q=80"
      ]
    }
  ];

  return (
    <div style={{ width: '100%', maxWidth: '1400px', margin: '0 auto', padding: '1rem 2rem', boxSizing: 'border-box', fontFamily: 'system-ui, sans-serif' }}>
      <div className="card" style={{ maxWidth: '650px', margin: '0 auto 3rem auto', padding: '2rem', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: 'var(--card-shadow)' }}>
        <h2 style={{ color: '#1e3a8a', marginBottom: '1.5rem', textAlign: 'center', margin: 0 }}>📝 Report a New Civic Grievance</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 'bold' }}>Brief Issue Title</label>
            <input type="text" placeholder="e.g., Main street light broken down" value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} required />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 'bold' }}>Responsible Administrative Domain</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}>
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

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 'bold' }}>Upload Real Evidence Photo</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} style={{ width: '100%' }} />
          </div>

          <div>
            <button type="button" onClick={handleFetchGPS} style={{ width: '100%', padding: '0.6rem', backgroundColor: '#f3f4f6', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }} disabled={isLocating}>
              {isLocating ? "Acquiring Satellite Uplink..." : "📍 Click to Tag My GPS Location"}
            </button>
            <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: '600', textAlign: 'center' }}>
              Selected Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 'bold' }}>Detailed Description</label>
            <textarea rows="4" placeholder="Provide specific details..." value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '100%', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} required></textarea>
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem', fontSize: '1rem', fontWeight: 'bold' }} disabled={isSubmitting}>
            {isSubmitting ? "Uploading Records..." : "Submit Official Complaint"}
          </button>
        </form>
      </div>

      <div style={{ width: '100%', backgroundColor: '#fafafa', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '2rem', boxSizing: 'border-box' }}>
        <h3 style={{ color: '#1e3a8a', marginTop: 0, marginBottom: '0.5rem', borderBottom: '2px solid #2563eb', paddingBottom: '0.5rem' }}>
          📘 Department Selection Guidelines & Visual Reference Matrix
        </h3>
        <p style={{ color: '#4b5563', fontSize: '0.95rem', marginBottom: '2rem' }}>
          Review the full-width layout index block below. Match your real-world incident parameters with the corresponding horizontal field segment and verified infrastructure problem photographs to route issues accurately.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
          {guidanceData.map((dept, index) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '8px', borderLeft: `5px solid ${dept.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', gap: '2rem', width: '100%', boxSizing: 'border-box' }}>
              <div style={{ flex: '1', minWidth: '400px' }}>
                <strong style={{ color: '#1e3a8a', fontSize: '1.1rem', display: 'block', marginBottom: '6px' }}>{dept.title}</strong>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#4b5563', lineHeight: '1.5' }}>{dept.desc}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
                {dept.imgs.map((imgUrl, imgIndex) => (
                  <div key={imgIndex} style={{ width: '110px', height: '80px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #e5e7eb', backgroundColor: '#f3f4f6' }}>
                    <img src={imgUrl} alt={`${dept.title} snapshot`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=110&q=80"; }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ReportIssue;