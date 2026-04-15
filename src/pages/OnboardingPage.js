import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MistBackground from '../components/MistBackground';

const MOOD_TAGS = ['#Stoic', '#Dard', '#Love', '#Ishq', '#RealityCheck', '#LateNight', '#Toota', '#Zindagi'];
const ROLES = [
  { id: 'reader', icon: '📖', label: 'Reader', desc: 'I love reading poetry' },
  { id: 'poet', icon: '✍️', label: 'Poet', desc: 'I write poetry' },
  { id: 'both', icon: '✨', label: 'Both', desc: 'I read and write' },
];

export default function OnboardingPage() {
  const { user, createUserProfile, fetchUserProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    bio: '',
    role: '',
    favTag: '',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!form.displayName || !form.role || !form.favTag) return;
    setLoading(true);
    try {
      // Check if profile already exists
      const existing = await fetchUserProfile(user.uid);
      if (!existing) {
        await createUserProfile(user.uid, {
          displayName: form.displayName,
          bio: form.bio,
          role: form.role,
          favTag: form.favTag,
          email: user.email,
          photoURL: user.photoURL,
          onboarded: true,
        });
      }
      navigate('/');
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '24px', position: 'relative',
    }}>
      <MistBackground />

      <div className="glass-card fade-up" style={{
        width: '100%', maxWidth: '500px', padding: '48px 44px',
        position: 'relative', zIndex: 1,
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <img src={user?.photoURL} alt="" style={{
            width: '72px', height: '72px', borderRadius: '50%',
            border: '2px solid rgba(201,168,76,0.4)',
            marginBottom: '16px', objectFit: 'cover',
          }} />
          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '30px', color: '#F0E6D3', marginBottom: '8px',
          }}>Welcome! 🌙</h2>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '16px', color: '#A09080', fontStyle: 'italic',
          }}>Bas ek minute — apni pehchaan batao...</p>
        </div>

        {/* Display Name */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block', fontFamily: "'Cinzel', serif",
            fontSize: '11px', letterSpacing: '2px', color: '#A09080',
            marginBottom: '8px',
          }}>YOUR NAME</label>
          <input className="input-dark"
            value={form.displayName}
            onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
            placeholder="Tumhara naam..."
          />
        </div>

        {/* Bio */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block', fontFamily: "'Cinzel', serif",
            fontSize: '11px', letterSpacing: '2px', color: '#A09080',
            marginBottom: '8px',
          }}>BIO <span style={{ color: '#5A5050' }}>(optional)</span></label>
          <textarea className="input-dark"
            value={form.bio}
            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
            placeholder="A soul who writes in the dark..."
            rows={2}
            style={{ resize: 'none' }}
          />
        </div>

        {/* Role */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block', fontFamily: "'Cinzel', serif",
            fontSize: '11px', letterSpacing: '2px', color: '#A09080',
            marginBottom: '12px',
          }}>I AM A...</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            {ROLES.map(r => (
              <button key={r.id} onClick={() => setForm(f => ({ ...f, role: r.id }))} style={{
                flex: 1, padding: '14px 10px', borderRadius: '12px',
                background: form.role === r.id ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${form.role === r.id ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
                color: form.role === r.id ? '#C9A84C' : '#A09080',
                cursor: 'none', textAlign: 'center', transition: 'all 0.2s ease',
              }}>
                <div style={{ fontSize: '22px', marginBottom: '4px' }}>{r.icon}</div>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '1px' }}>{r.label}</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '12px', color: '#5A5050', marginTop: '2px' }}>{r.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Favourite Tag */}
        <div style={{ marginBottom: '32px' }}>
          <label style={{
            display: 'block', fontFamily: "'Cinzel', serif",
            fontSize: '11px', letterSpacing: '2px', color: '#A09080',
            marginBottom: '12px',
          }}>FAVOURITE MOOD</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {MOOD_TAGS.map(tag => (
              <button key={tag} onClick={() => setForm(f => ({ ...f, favTag: tag }))} style={{
                padding: '8px 16px', borderRadius: '50px',
                background: form.favTag === tag ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${form.favTag === tag ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
                color: form.favTag === tag ? '#C9A84C' : '#A09080',
                fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
                cursor: 'none', transition: 'all 0.2s ease',
              }}>{tag}</button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} disabled={loading || !form.displayName || !form.role || !form.favTag}
          className="btn-gold" style={{
            width: '100%', padding: '16px',
            opacity: (!form.displayName || !form.role || !form.favTag) ? 0.5 : 1,
          }}>
          {loading ? 'Setting up...' : 'BEGIN THE JOURNEY →'}
        </button>
      </div>
    </div>
  );
}
