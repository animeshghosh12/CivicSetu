import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { 
  Loader2, 
  Mail,
  Calendar
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function Home() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [chartData, setChartData] = useState([]);
  const [resolvedIssues, setResolvedIssues] = useState([]);
  const [userLocation, setUserLocation] = useState([22.5726, 88.4319]); 
  const [locationLoaded, setLocationLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [animate, setAnimate] = useState(false);
  const [trackingIdInput, setTrackingIdInput] = useState('');

  const branchInCharges = [
    { name: "Roads & Transport Department", officer: "Er. A. K. Banerjee", email: "roads@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=300&q=80" },
    { name: "Water Management Department", officer: "Er. S. Dasgupta", email: "water@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1542013936693-8848e5744431?auto=format&fit=crop&w=300&q=80" },
    { name: "Sanitation & Garbage Department", officer: "Smt. R. Mukherjee", email: "sanitation@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=300&q=80" },
    { name: "Electricity & Streetlights Department", officer: "Er. P. K. Mitra", email: "electricity@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1542931287-023b922fa89b?auto=format&fit=crop&w=300&q=80" },
    { name: "Drainage Department", officer: "Er. N. Ghoshal", email: "drainage@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=300&q=80" },
    { name: "Police Department", officer: "Insp. S. Chakraborty", email: "police@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1566908829749-0105b38f8cf9?auto=format&fit=crop&w=300&q=80" },
    { name: "Traffic Department", officer: "Shri K. R. Sharma", email: "traffic@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1510906594845-bc082582c8cc?auto=format&fit=crop&w=300&q=80" },
    { name: "Health Department", officer: "Dr. B. Roy (CMOH)", email: "health@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1584036561566-baf241830990?auto=format&fit=crop&w=300&q=80" },
    { name: "Transport Department", officer: "Shri D. Sen (RTO)", email: "transport@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=300&q=80" },
    { name: "Fire & Emergency Department", officer: "Shri A. Sen (DO)", email: "fire@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1600697395593-e9dc66797b43?auto=format&fit=crop&w=300&q=80" },
    { name: "Town Planning Department", officer: "Smt. T. Bhaduri", email: "town@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=300&q=80" },
    { name: "Encroachment Department", officer: "Shri S. Naskar", email: "encroachment@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=300&q=80" },
    { name: "Parks & Gardens Department", officer: "Shri B. Pal", email: "parks@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1580137189272-c9379f8864fd?auto=format&fit=crop&w=300&q=80" },
    { name: "Grievance Department", officer: "Smt. M. Ghosh", email: "grievance@civicsetu.gov.in", img: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=300&q=80" }
  ];

  const shorthandNames = {
    'Roads & Transport': 'Roads', 'Water Management': 'Water', 'Sanitation & Garbage': 'Sanitation', 'Electricity & Streetlights': 'Electricity',
    'Drainage': 'Drainage', 'Police': 'Police', 'Traffic': 'Traffic', 'Health': 'Health', 'Transport': 'Transport', 'Fire & Emergency': 'Fire',
    'Town Planning': 'Planning', 'Encroachment': 'Encroach', 'Parks & Gardens': 'Parks', 'Grievance': 'Grievance'
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation([pos.coords.latitude, pos.coords.longitude]);
          setLocationLoaded(true);
        },
        () => setLocationLoaded(true)
      );
    } else {
      setLocationLoaded(true);
    }

    const fetchHomeData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/issues/all');
        if (response.data.success) {
          const normalizedData = response.data.data.map(issue => {
            if (issue.category === 'Road' || issue.category === 'Roads') issue.category = 'Roads & Transport';
            if (issue.category === 'Water') issue.category = 'Water Management';
            return issue;
          });
          
          const activePending = normalizedData.filter(i => i.status === 'Pending').length;
          const activeInProgress = normalizedData.filter(i => i.status === 'In Progress').length;
          const activeResolved = normalizedData.filter(i => i.status === 'Resolved').length;

          setMetrics({
            total: activePending + activeInProgress + activeResolved,
            pending: activePending,
            inProgress: activeInProgress,
            resolved: activeResolved
          });

          const depts = [
            'Roads & Transport', 'Water Management', 'Sanitation & Garbage', 'Electricity & Streetlights',
            'Drainage', 'Police', 'Traffic', 'Health', 'Transport', 'Fire & Emergency',
            'Town Planning', 'Encroachment', 'Parks & Gardens', 'Grievance'
          ];

          const analyticsMap = depts.map(d => {
            const deptIssues = normalizedData.filter(i => i.category === d);
            return {
              name: shorthandNames[d] || d,
              'Pending': deptIssues.filter(i => i.status === 'Pending').length,
              'In Progress': deptIssues.filter(i => i.status === 'In Progress').length,
              'Resolved': deptIssues.filter(i => i.status === 'Resolved').length,
              'Rejected': deptIssues.filter(i => i.status === 'Rejected').length,
              'Total': deptIssues.length
            };
          });
          setChartData(analyticsMap);

          const filteredResolved = normalizedData
            .filter(i => i.status === 'Resolved')
            .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
            .slice(0, 2); 
          
          setResolvedIssues(filteredResolved);
        }
      } catch (error) {
        console.error("Failed syncing portal arrays:", error);
      } finally {
        setLoading(false);
        setTimeout(() => setAnimate(true), 50);
      }
    };

    fetchHomeData();
  }, []);

  const handleTrackIssueSubmit = (e) => {
    e.preventDefault();
    if (!trackingIdInput.trim()) return alert("Please enter a valid Report ID code.");
    navigate(`/track/${trackingIdInput.trim().toUpperCase()}`);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '70vh', flexDirection: 'column', gap: '1rem' }}>
        <Loader2 size={45} className="animate-spin" style={{ color: '#1e3a8a' }} />
        <h3 style={{ fontFamily: 'system-ui', color: '#1e3a8a' }}>Assembling CivicSetu Hub Matrices...</h3>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', backgroundColor: '#ffffff', margin: 0, padding: 0, opacity: animate ? 1 : 0, transform: animate ? 'translateY(0)' : 'translateY(15px)', transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}>
      
      {/* HERO SECTION */}
      <section style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem', padding: '5rem 4rem', alignItems: 'center', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)' }}>
        <div>
          <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '4.5rem', fontWeight: '900', color: '#1e3a8a', margin: '0 0 1rem 0', letterSpacing: '-1px' }}>
            CivicSetu
          </motion.h1>
          <h2 style={{ color: '#0f172a', fontSize: '2rem', fontWeight: '800', lineHeight: '1.2', marginBottom: '1rem' }}>“Bridging Citizens and Governance”</h2>
          <p style={{ color: '#475569', fontSize: '1.1rem', lineHeight: '1.6', margin: '0 0 2rem 0' }}>
            Report civic issues instantly with geo-tagged photos, track progress in real time, and help authorities build safer and cleaner communities.
          </p>
          <div style={{ backgroundColor: 'white', padding: '1.25rem', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(30,58,138,0.08)', border: '1px solid #e2e8f0', maxWidth: '520px', marginBottom: '1.5rem' }}>
            <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#1e3a8a', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>🔍 Real-Time Issue Track Center</span>
            <form onSubmit={handleTrackIssueSubmit} style={{ display: 'flex', gap: '8px' }}>
              <input type="text" placeholder="Enter Alphanumeric Report ID (e.g., SETU-123456)" value={trackingIdInput} onChange={(e) => setTrackingIdInput(e.target.value)} style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none' }} />
              <button type="submit" style={{ padding: '0.75rem 1.5rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer' }}>Track Live Status</button>
            </form>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/report" style={{ textDecoration: 'none' }}><button style={{ padding: '0.9rem 2rem', backgroundColor: '#1e3a8a', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}>Report New Issue</button></Link>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <img src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=500&q=80" alt="Civic Center Layout" style={{ width: '100%', maxHeight: '360px', objectFit: 'cover', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
        </div>
      </section>

      {/* LIVE ISSUE STATUS OVERVIEW SECTION */}
      <section style={{ padding: '4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <h3 style={{ color: '#0f172a', fontSize: '1.75rem', fontWeight: '800', marginBottom: '2rem', textAlign: 'center' }}>Live Civic Issue Overview</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
          <div style={{ borderTop: '4px solid #1e3a8a', padding: '1.5rem', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '2.5rem', color: '#1e3a8a', fontWeight: '800' }}>{metrics.total}</h2>
            <p style={{ margin: 0, color: '#4b5563', fontSize: '0.9rem', fontWeight: '700' }}>Total Complaints</p>
          </div>
          <div style={{ borderTop: '4px solid #f59e0b', padding: '1.5rem', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '2.5rem', color: '#b45309', fontWeight: '800' }}>{metrics.pending}</h2>
            <p style={{ margin: 0, color: '#d97706', fontSize: '0.9rem', fontWeight: '700' }}>Pending</p>
          </div>
          <div style={{ borderTop: '4px solid #3b82f6', padding: '1.5rem', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '2.5rem', color: '#1d4ed8', fontWeight: '800' }}>{metrics.inProgress}</h2>
            <p style={{ margin: 0, color: '#2563eb', fontSize: '0.9rem', fontWeight: '700' }}>Processing</p>
          </div>
          <div style={{ borderTop: '4px solid #10b981', padding: '1.5rem', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '2.5rem', color: '#065f46', fontWeight: '800' }}>{metrics.resolved}</h2>
            <p style={{ margin: 0, color: '#10b981', fontSize: '0.9rem', fontWeight: '700' }}>Resolved</p>
          </div>
        </div>
      </section>

      {/* RECHART DIAGRAM OVERVIEW */}
      <section style={{ padding: '2rem 4rem', maxWidth: '950px', margin: '0 auto' }}>
        <h3 style={{ color: '#1e3a8a', fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '1.5rem', textAlign: 'center' }}>Department-wise Issue Analytics</h3>
        <div style={{ padding: '1.5rem', backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', height: '280px', border: '1px solid #e2e8f0' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 5 }} />
              <Bar dataKey="Pending" fill="#fca5a5" radius={[2, 2, 0, 0]} />
              <Bar dataKey="In Progress" fill="#93c5fd" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Resolved" fill="#86efac" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* TIMELINE SCHEMATIC TRACKING */}
      <section style={{ padding: '4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <h3 style={{ color: '#0f172a', fontSize: '1.75rem', fontWeight: '800', marginBottom: '3rem', textAlign: 'center' }}>How CivicSetu Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
          <div style={{ textAlign: 'center' }}><div style={{ width: '50px', height: '50px', backgroundColor: '#eff6ff', color: '#1e3a8a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', fontWeight: 'bold' }}>📸</div><h4>Step 1: Report Issue</h4><p style={{ fontSize: '0.85rem', color: '#64748b' }}>Upload image + location + issue details</p></div>
          <div style={{ textAlign: 'center' }}><div style={{ width: '50px', height: '50px', backgroundColor: '#f0fdf4', color: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', fontWeight: 'bold' }}>🏢</div><h4>Step 2: Auto Routing</h4><p style={{ fontSize: '0.85rem', color: '#64748b' }}>Complaint goes to the correct department</p></div>
          <div style={{ textAlign: 'center' }}><div style={{ width: '50px', height: '50px', backgroundColor: '#fffbeb', color: '#d97706', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', fontWeight: 'bold' }}>⚙️</div><h4>Step 3: Track Progress</h4><p style={{ fontSize: '0.85rem', color: '#64748b' }}>Pending → In Progress → Resolved</p></div>
          <div style={{ textAlign: 'center' }}><div style={{ width: '50px', height: '50px', backgroundColor: '#fdf2f8', color: '#db2777', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', fontWeight: 'bold' }}>✅</div><h4>Step 4: Resolution</h4><p style={{ fontSize: '0.85rem', color: '#64748b' }}>Authorities resolve issue and upload proof</p></div>
        </div>
      </section>

      {/* RECENTLY RESOLVED ROW CARD MATRIX */}
      <section style={{ backgroundColor: '#f8fafc', padding: '5rem 4rem', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h3 style={{ color: '#0f172a', fontSize: '1.75rem', fontWeight: '800', marginBottom: '2.5rem', textAlign: 'center' }}>Recently Resolved Issues</h3>
          
          {resolvedIssues.length === 0 ? (
            <div style={{ backgroundColor: 'white', padding: '3rem', textAlign: 'center', borderRadius: '12px', color: '#64748b', border: '1px solid #e2e8f0' }}>
              ✓ Case logs show optimal structural repair metrics once field logs populate.
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
              {resolvedIssues.map((issue) => (
                <div key={issue._id} style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', width: '500px', height: '340px', boxSizing: 'border-box' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: '160px', minHeight: '160px', backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                    <div style={{ position: 'relative', height: '100%', overflow: 'hidden' }}>
                      {issue.imageUrl ? <img src={issue.imageUrl} alt="Before" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', backgroundColor: '#e2e8f0', color: '#64748b', fontSize: '0.8rem' }}>No Photo Attached</div>}
                      <span style={{ position: 'absolute', bottom: '6px', left: '8px', backgroundColor: '#ef4444', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 'bold', zIndex: 10 }}>BEFORE</span>
                    </div>
                    <div style={{ position: 'relative', height: '100%', borderLeft: '2px solid white', overflow: 'hidden' }}>
                      {issue.resolutionImageUrl ? <img src={issue.resolutionImageUrl} alt="After" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', backgroundColor: '#d1fae5', color: '#065f46', fontSize: '0.8rem', fontWeight: 'bold' }}>🛠️ Field Fixed</div>}
                      <span style={{ position: 'absolute', bottom: '6px', right: '8px', backgroundColor: '#10b981', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 'bold', zIndex: 10 }}>RESOLVED ✅</span>
                    </div>
                  </div>
                  <div style={{ padding: '1.25rem', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '6px', justifyContent: 'space-between', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', overflow: 'hidden' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: '4px', whiteSpace: 'nowrap' }}>{issue.category}</span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', gap: '4px', alignItems: 'center', whiteSpace: 'nowrap' }}><Calendar size={12} /> {new Date(issue.updatedAt || issue.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={issue.title}>{issue.title}</h4>
                    </div>
                    <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', borderLeft: '3px solid #10b981', height: '85px', maxHeight: '85px', overflowY: 'auto', boxSizing: 'border-box', overflowWrap: 'break-word', wordBreak: 'break-word', whiteSpace: 'normal' }}>
                      <strong style={{ display: 'block', fontSize: '0.75rem', color: '#10b981', marginBottom: '2px', textTransform: 'uppercase' }}>Resolution Note:</strong>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#334155', lineHeight: '1.4', textAlign: 'justify' }}>{issue.resolutionText || 'The complaint has been successfully inspected, resolved, and verified by our departmental team.'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* MAP TELEMETRY DISPLAY */}
      <section style={{ padding: '4rem 4rem 1rem 4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <h3 style={{ color: '#0f172a', fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', textAlign: 'center' }}>📍 Pinpoint Your Active Coordinate Boundary</h3>
        <p style={{ color: '#64748b', fontSize: '0.95rem', textAlign: 'center', marginBottom: '2rem' }}>Identify your live structural position parameters instantly across our civic operational grid.</p>
        <div style={{ height: '320px', width: '100%', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', zIndex: 1, border: '1px solid #cbd5e1' }}>
          {locationLoaded ? (
            <MapContainer center={userLocation} zoom={14} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
              <Marker position={userLocation}>
                <Popup><div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>🎯 You are located within this sector block</div></Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}><Loader2 className="animate-spin" /> Querying tracking telemetry...</div>
          )}
        </div>
      </section>

      {/* GENERAL INFORMATION PANELS */}
      <section style={{ backgroundColor: '#f8fafc', padding: '5rem 4rem', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginBottom: '1.25rem' }}>About CivicSetu</h2>
            <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: '1.6', textAlign: 'justify', margin: '0 0 1.5rem 0' }}>
              CivicSetu is a citizen-driven civic issue reporting and governance platform designed to connect people with authorities transparently and efficiently.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem', color: '#334155' }}>
              <div>✓ <strong>Geo-tagged complaint reporting:</strong> Pinpoint exact failure anchors via active GPS.</div>
              <div>✓ <strong>Real-time tracking:</strong> Live status shifts shared on personal developer logs.</div>
              <div>✓ <strong>Department coordination:</strong> Immediate cross-department field workflows.</div>
              <div>✓ <strong>Faster resolution:</strong> Drastically cuts down administrative verification cycles.</div>
              <div>✓ <strong>Transparent governance:</strong> Builds deep public mutual trust layers.</div>
            </div>
          </div>
          <div style={{ height: '300px', borderRadius: '16px', overflow: 'hidden', border: '1px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <img src="\about civicsetu.png" alt="Bridge connection" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {/* DEPARTMENT CARDS GRID */}
      <section style={{ padding: '5rem 4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <h3 style={{ color: '#1e3a8a', fontSize: '1.75rem', fontWeight: '800', marginBottom: '2.5rem', borderBottom: '2px solid #e5e7eb', paddingBottom: '0.5rem' }}>
          🏢 Departmental Administration & Field Boundaries
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {branchInCharges.map((row, index) => {
            const catName = row.name.replace(' Department', '');
            const shortName = shorthandNames[catName] || catName;
            const stats = chartData.find(d => d.name === shortName) || { Pending: 0, 'In Progress': 0, Resolved: 0, Rejected: 0, Total: 0 };

            return (
              <motion.div key={index} style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} whileHover={{ scale: 1.02, boxShadow: '0 20px 25px -5px rgba(30,58,138,0.1)' }}>
                <div style={{ width: '100%', height: '110px', overflow: 'hidden' }}><img src={row.img} alt={row.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <strong style={{ color: '#1e3a8a', fontSize: '0.95rem' }}>{row.name}</strong>
                    <span style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Total: {stats.Total}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#0f172a', fontWeight: '600', marginTop: '4px' }}>👤 In-Charge: {row.officer}</span>
                  <a href={`mailto:${row.email}`} style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.75rem', marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '10px' }}><Mail size={11} /> {row.email}</a>
                  
                  {/* DEPARTMENT LIVE ISSUE METRICS ADDED HERE */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px', textAlign: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                     <div style={{ backgroundColor: '#fffbeb', color: '#d97706', padding: '4px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>Pending: {stats.Pending}</div>
                     <div style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '4px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>In Progess: {stats['In Progress']}</div>
                     <div style={{ backgroundColor: '#f0fdf4', color: '#059669', padding: '4px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>Resolved: {stats.Resolved}</div>
                     
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* DEVELOPER SIGNATURE CARD BLOCK */}
      <section style={{ padding: '0 4rem 4rem 4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '16px', padding: '1.5rem 2rem' }}>
          <div style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '0.85rem', borderRadius: '12px', fontWeight: 'bold' }}>👤</div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#2563eb', letterSpacing: '0.5px', display: 'block', marginBottom: '2px' }}>CORE PLATFORM ARCHITECT ENGINEERING INFORMATION</span>
            <strong style={{ fontSize: '1.2rem', color: '#1e3a8a', display: 'block' }}>Animesh Ghosh</strong>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '4px', fontSize: '0.85rem', color: '#4b5563', fontWeight: '500' }}>
              <span>📞 Contact Line: <strong>+91 8116045041</strong></span>
              <span>✉️ Developer Email: <strong>animeshghosh3015@gmail.com</strong></span>
              <span>🏛️ Branch: <strong>Techno Main Salt Lake (IT Dept)</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* DONATION WELFARE CARD BANNER */}
      <section style={{ padding: '4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <div style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)', borderRadius: '24px', padding: '3.5rem', display: 'grid', gridTemplateColumns: '1.10fr 1fr', gap: '4rem', alignItems: 'center', color: 'white', boxShadow: '0 20px 40px -15px rgba(30,58,138,0.4)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#38bdf8" stroke="#38bdf8" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              CIVIC ENGAGEMENT
            </div>
            <h2 style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0 0 1rem 0', color: 'white' }}>Support Safer Communities</h2>
            <p style={{ margin: 0, fontSize: '1.05rem', color: '#cbd5e1', lineHeight: '1.6', textAlign: 'justify' }}>
              Citizens can contribute towards expanding public safety networks, emergency medical support toolkits, active civic improvements, and comprehensive regional community welfare systems. Invest in your neighborhood's shared future.
            </p>
          </div>

          <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '2rem', display: 'flex', gap: '2rem', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '15px', right: '15px', color: '#34d399', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: 'rgba(52,211,153,0.15)', padding: '4px 10px', borderRadius: '20px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg> Secure Gate
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.85rem', color: '#cbd5e1', flex: 1 }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', fontWeight: 'bold', color: '#ffffff' }}>Bank Clearance Directory</h3>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>BANK NAME</span>
                <strong style={{ fontSize: '0.95rem' }}>Punjab National Bank (PNB)</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>ACCOUNT SEED NUMBER</span>
                <strong style={{ fontSize: '0.95rem' }}>4512000100985541</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>IFSC ROUTING HANDLE</span>
                <strong style={{ fontSize: '0.95rem' }}>PUNB0451200 (PNB Salt Lake)</strong>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px', marginTop: '4px' }}>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>INSTANT UPI SPEED ID</span>
                <strong style={{ color: '#34d399', fontSize: '0.95rem' }}>civicsetu@pnb</strong>
              </div>
            </div>

            <div style={{ width: '140px', height: '140px', backgroundColor: '#ffffff', borderRadius: '12px', padding: '6px', boxSizing: 'border-box', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
              <img src="/barcode.jpeg" alt="Bank QR Code Clearance Dossier" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
          </div>
        </div>
      </section>

      {/* GLOBAL BRAND FOOTER */}
      <footer style={{ backgroundColor: '#0f172a', color: '#94a3b8', padding: '5rem 4rem 2rem 4rem', borderTop: '4px solid #1e3a8a' }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: '4rem', borderBottom: '1px solid #334155', paddingBottom: '3.5rem', marginBottom: '2rem' }}>
          <div>
            <h3 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>🏛️ CivicSetu</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.5' }}>Bridging Citizens and Governance. Empowering local neighborhoods with complete administrative structural transparency networks.</p>
          </div>
          <div>
            <h5 style={{ color: 'white', fontSize: '0.95rem', fontWeight: 'bold', margin: '0 0 1.25rem 0' }}>Quick Links</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <Link to="/report" style={{ color: '#94a3b8', textDecoration: 'none' }}>Report New Issue</Link>
              <Link to="/my-reports" style={{ color: '#94a3b8', textDecoration: 'none' }}>Track Issue Progress</Link>
            </div>
          </div>
          <div>
            <h5 style={{ color: 'white', fontSize: '0.95rem', fontWeight: 'bold', margin: '0 0 1.25rem 0' }}>Emergency</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
              <div>Police Emergency: <strong>100</strong></div>
              <div>Fire Control Unit: <strong>101</strong></div>
              <div>Ambulance Unit: <strong>102</strong></div>
            </div>
          </div>
          <div>
            <h5 style={{ color: 'white', fontSize: '0.95rem', fontWeight: 'bold', margin: '0 0 1.25rem 0' }}>Contact Info</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
              <div>Email: support@civicsetu.gov.in</div>
              <div>Helpline: +91 33 2357 XXXX</div>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: '1300px', margin: '0 auto', textAlign: 'center', fontSize: '0.85rem', color: '#475569' }}>
          <p style={{ margin: 0 }}>© 2026 CivicSetu — “Bridging Citizens and Governance”</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;