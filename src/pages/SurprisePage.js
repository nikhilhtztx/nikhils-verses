import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import PoemCard from '../components/PoemCard';

export default function SurprisePage() {
  const [poem, setPoem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);

  async function fetchRandom() {
    setSpinning(true);
    setPoem(null);
    try {
      const snap = await getDocs(query(collection(db, 'poems'), where('status', '==', 'approved')));
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      if (all.length > 0) {
        setPoem(all[Math.floor(Math.random() * all.length)]);
      }
    } catch (err) { console.error(err); }
    setLoading(false);
    setTimeout(() => setSpinning(false), 600);
  }

  useEffect(() => { fetchRandom(); }, []);

  return (
    <div style={{ padding: '40px 32px', maxWidth: '640px' }}>
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>DISCOVER</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', color: '#F0E6D3' }}>Surprise Me 🎲</h1>
        <div style={{ width: '50px', height: '1px', background: 'linear-gradient(90deg, #C9A84C, transparent)', marginTop: '12px' }} />
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '17px', color: '#A09080', marginTop: '12px' }}>
          Ek random poem — jo shayad tumhare dil ko chhu jaaye...
        </p>
      </div>

      {/* Poem */}
      <div style={{
        opacity: spinning ? 0 : 1,
        transform: spinning ? 'translateY(12px)' : 'translateY(0)',
        transition: 'all 0.5s ease',
        marginBottom: '28px',
      }}>
        {loading ? (
          <div style={{ height: '300px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', animation: 'shimmer 1.5s ease infinite' }} />
        ) : poem ? (
          <PoemCard poem={poem} featured />
        ) : (
          <div style={{ textAlign: 'center', padding: '60px', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', fontStyle: 'italic' }}>
            No poems yet in the universe...
          </div>
        )}
      </div>

      <button className="btn-gold" onClick={fetchRandom} disabled={spinning} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '18px', display: 'inline-block', animation: spinning ? 'spin 0.6s ease' : 'none' }}>🎲</span>
        {spinning ? 'FINDING...' : 'ANOTHER ONE →'}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
