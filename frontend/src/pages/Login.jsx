import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

function Login() {
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectDestination = location.state?.from?.pathname || "/";

  // Handles standard email/password login and registration
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUpMode) {
        if (!identifier || !password || !fullName) {
          setLoading(false);
          return alert("Please fill out all registration fields completely.");
        }
        
        // Secure backend registration
        await axios.post('http://localhost:5000/api/auth/register', {
          fullName,
          identifier,
          password
        });
        
        alert("🎉 Account created securely! Please sign in with your new credentials.");
        setIsSignUpMode(false);
        setPassword('');
        
      } else {
        // Secure backend login
        const res = await axios.post('http://localhost:5000/api/auth/login', {
          identifier,
          password
        });

        if (res.data.success) {
          // Save JWT token and session data
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('isCitizenLoggedIn', 'true');
          localStorage.setItem('citizenUser', res.data.user.email);
          localStorage.setItem('citizenProfile', JSON.stringify(res.data.user));
          
          window.location.href = redirectDestination;
        }
      }
    } catch (err) {
      alert(`❌ ${err.response?.data?.message || "Authentication failed."}`);
    } finally {
      setLoading(false);
    }
  };

  // Handles Google Single Sign-On
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const decoded = jwtDecode(credentialResponse.credential);
      
      const res = await axios.post('http://localhost:5000/api/auth/google', {
        email: decoded.email,
        name: decoded.name
      });

      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('isCitizenLoggedIn', 'true');
        localStorage.setItem('citizenUser', res.data.user.email);
        localStorage.setItem('citizenProfile', JSON.stringify(res.data.user));
        
        window.location.href = redirectDestination;
      }
    } catch (err) {
      alert("❌ Google Authentication failed on the server.");
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', padding: '1rem', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '440px', backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', padding: '2.5rem 2rem', border: '1px solid #f3f4f6', boxSizing: 'border-box' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', backgroundColor: '#eff6ff', borderRadius: '12px', color: '#2563eb', fontSize: '1.5rem', marginBottom: '1rem' }}>
            {isSignUpMode ? "✍️" : "🔐"}
          </div>
          <h2 style={{ color: '#1e3a8a', fontSize: '1.75rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
            {isSignUpMode ? "Create Account" : "Welcome Back"}
          </h2>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: 0, lineHeight: '1.5' }}>
            {isSignUpMode ? "Join our civic platform to report issues seamlessly." : "Please authenticate your credentials to manage your issues."}
          </p>
        </div>

        {/* GOOGLE LOGIN BUTTON */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <GoogleLogin 
            onSuccess={handleGoogleSuccess}
            onError={() => alert('❌ Google Login Failed')}
            theme="outline"
            size="large"
            width="100%"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0', color: '#9ca3af', fontSize: '0.85rem' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }}></div>
          <span style={{ margin: '0 1rem' }}>OR CONTINUE WITH EMAIL</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }}></div>
        </div>

        <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {isSignUpMode && (
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Full Name</label>
              <input 
                type="text" 
                placeholder="Enter your full name" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', outline: 'none' }}
                required
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Email Address</label>
            <input 
              type="email" 
              placeholder="citizen@example.com" 
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', outline: 'none' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Secure Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', outline: 'none' }}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ width: '100%', padding: '0.75rem 1.5rem', fontSize: '1rem', fontWeight: '600', color: '#ffffff', backgroundColor: '#2563eb', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '0.5rem', boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Authenticating..." : (isSignUpMode ? "Register Account" : "Sign In to Portal")}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '1.25rem', fontSize: '0.875rem' }}>
          {isSignUpMode ? (
            <p style={{ margin: 0, color: '#4b5563' }}>Already have an account? <span onClick={() => setIsSignUpMode(false)} style={{ color: '#2563eb', fontWeight: 'bold', cursor: 'pointer' }}>Sign In</span></p>
          ) : (
            <p style={{ margin: 0, color: '#4b5563' }}>New to the portal? <span onClick={() => setIsSignUpMode(true)} style={{ color: '#2563eb', fontWeight: 'bold', cursor: 'pointer' }}>Create an account</span></p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;