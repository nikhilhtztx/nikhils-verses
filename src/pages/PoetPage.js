import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import PoemCard from '../components/PoemCard';

const NIKHIL_PHOTO = '/nikhil-photo.jpg';
const INSTAGRAM = 'https://instagram.com/nihaals.ink';

export default function PoetPage() {
  const [featuredPoems, setFeaturedPoems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const q = query(
          collection(db, 'poems'),
          where('status', '==', 'approved'),
          where('featuredOnPoetPage', '==', true),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setFeaturedPoems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
    fetchFeatured();
  }, []);

  return (
    <div style={{ padding: '40px 32px', maxWidth: '900px' }}>
      {/* Header label */}
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '40px' }}>
        THE POET
      </div>

      {/* Profile Section */}
      <div className="glass-card" style={{ padding: '40px', marginBottom: '48px', display: 'flex', gap: '36px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Photo */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{
            width: '120px', height: '120px', borderRadius: '50%',
            border: '2px solid rgba(201,168,76,0.4)',
            overflow: 'hidden',
            boxShadow: '0 0 30px rgba(201,168,76,0.15)',
          }}>
            <img
              src={NIKHIL_PHOTO}
              alt="Nikhil"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => {
                e.target.style.display = 'none';
                e.target.parentElement.style.background = 'rgba(201,168,76,0.1)';
                e.target.parentElement.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:40px;">🌙</div>';
              }}
            />
          </div>
          {/* Gold ring */}
          <div style={{
            position: 'absolute', inset: '-4px', borderRadius: '50%',
            border: '1px solid rgba(201,168,76,0.2)',
            animation: 'pulse-gold 3s ease infinite',
          }} />
        </div>

        {/* Info */}
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '38px', fontWeight: 900, color: '#F0E6D3', lineHeight: 1, marginBottom: '8px' }}>
            Nikhil
          </h1>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '3px', color: 'rgba(201,168,76,0.5)', marginBottom: '16px' }}>
            POET · WRITER · SOUL
          </div>
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '18px', color: '#A09080', lineHeight: 1.7, marginBottom: '24px', maxWidth: '480px' }}>
            "Jo kaha nahi, woh yahan hai — andheron mein likhi kavitayen, roshni ki talash mein..."
          </p>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            padding: '12px 24px', borderRadius: '50px',
            background: 'rgba(201,168,76,0.08)',
            border: '1px solid rgba(201,168,76,0.25)',
            color: '#C9A84C', textDecoration: 'none',
            fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '2px',
            transition: 'all 0.3s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,168,76,0.15)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(201,168,76,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(201,168,76,0.08)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
              <circle cx="12" cy="12" r="4"/>
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
            </svg>
            @nihaals.ink
          </a>
        </div>
      </div>

      {/* Featured Works */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)' }}>
            ⭐ SELECTED WORKS
          </div>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, rgba(201,168,76,0.2), transparent)' }} />
        </div>

        {loading && (
          <div style={{ display: 'flex', gap: '20px' }}>
            {[1, 2].map(i => (
              <div key={i} style={{ flex: 1, height: '200px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', animation: 'shimmer 1.5s ease infinite' }} />
            ))}
          </div>
        )}

        {!loading && featuredPoems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', color: '#5A5050' }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>✍️</div>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', fontStyle: 'italic' }}>
              Featured poems coming soon...
            </p>
          </div>
        )}

        {!loading && featuredPoems.length > 0 && (
          <div style={{ columns: '320px', columnGap: '20px' }}>
            {featuredPoems.map((poem, i) => (
              <div key={poem.id} style={{ breakInside: 'avoid', marginBottom: '20px', animationDelay: `${i * 0.1}s` }} className="fade-up">
                <PoemCard poem={poem} featured />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
