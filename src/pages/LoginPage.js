import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MistBackground from '../components/MistBackground';

export default function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGoogleLogin() {
    setLoading(true);
    setError('');
    try {
      const user = await signInWithGoogle();
      // Check if new user needs onboarding
      navigate('/onboarding');
    } catch (err) {
      setError('Sign in failed. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', padding: '24px',
    }}>
      <MistBackground />

      <div className="glass-card fade-up" style={{
        width: '100%', maxWidth: '440px',
        padding: '52px 44px', textAlign: 'center',
        position: 'relative', zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{
          fontFamily: "'Cinzel', serif", fontSize: '11px',
          letterSpacing: '5px', color: 'rgba(201,168,76,0.5)',
          marginBottom: '8px',
        }}>NIKHIL'S</div>
        <div style={{
          fontFamily: "'Playfair Display', serif", fontSize: '42px',
          fontWeight: 900, color: '#F0E6D3', marginBottom: '8px',
        }}>Verses</div>
        <div style={{
          width: '50px', height: '1px', margin: '0 auto 32px',
          background: 'linear-gradient(90deg, transparent, #C9A84C, transparent)',
        }} />

        <p style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '18px', color: '#A09080',
          lineHeight: 1.7, marginBottom: '40px', fontStyle: 'italic',
        }}>
          "Jo kaha nahi, woh yahan hai..."
        </p>

        {error && (
          <div style={{
            background: 'rgba(255,80,80,0.1)', border: '1px solid rgba(255,80,80,0.2)',
            borderRadius: '8px', padding: '12px', marginBottom: '20px',
            color: '#ff8080', fontSize: '14px', fontFamily: 'sans-serif',
          }}>{error}</div>
        )}

        <button onClick={handleGoogleLogin} disabled={loading} style={{
          width: '100%', padding: '16px 24px',
          background: loading ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '14px', cursor: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px',
          color: '#F0E6D3', fontFamily: "'Cormorant Garamond', serif",
          fontSize: '18px', transition: 'all 0.3s ease',
          marginBottom: '16px',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.09)'; e.currentTarget.style.borderColor = 'rgba(201,168,76,0.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
        >
          {loading ? (
            <div style={{
              width: '20px', height: '20px', border: '2px solid rgba(201,168,76,0.3)',
              borderTopColor: '#C9A84C', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          )}
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        <button onClick={() => navigate('/')} style={{
          background: 'none', border: 'none', color: '#5A5050',
          fontFamily: "'Cormorant Garamond', serif", fontSize: '15px',
          cursor: 'none', transition: 'color 0.2s ease',
        }}
          onMouseEnter={e => e.target.style.color = '#A09080'}
          onMouseLeave={e => e.target.style.color = '#5A5050'}
        >
          Browse without signing in →
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
