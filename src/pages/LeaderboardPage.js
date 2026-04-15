import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

export default function LeaderboardPage() {
  const [topPoems, setTopPoems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      try {
        const q = query(collection(db, 'poems'), where('status', '==', 'approved'), orderBy('likes', 'desc'), limit(10));
        const snap = await getDocs(q);
        setTopPoems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    fetch();
  }, []);

  const MEDALS = ['🥇', '🥈', '🥉'];

  return (
    <div style={{ padding: '40px 32px', maxWidth: '700px' }}>
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>HALL OF FAME</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', color: '#F0E6D3' }}>Leaderboard 🏆</h1>
        <div style={{ width: '50px', height: '1px', background: 'linear-gradient(90deg, #C9A84C, transparent)', marginTop: '12px' }} />
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '17px', color: '#A09080', marginTop: '12px' }}>
          Sabse zyada pyaar paane waali kavitayen...
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1,2,3,4,5].map(i => (
            <div key={i} style={{ height: '80px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', animation: 'shimmer 1.5s ease infinite', animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      ) : topPoems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', fontStyle: 'italic' }}>
          Abhi koi poems nahi hain...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {topPoems.map((poem, i) => (
            <div key={poem.id} className="glass-card fade-up" style={{
              padding: '20px 24px',
              animationDelay: `${i * 0.07}s`,
              borderColor: i === 0 ? 'rgba(201,168,76,0.3)' : undefined,
              background: i === 0 ? 'rgba(201,168,76,0.05)' : undefined,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  fontSize: i < 3 ? '28px' : '18px',
                  minWidth: '40px', textAlign: 'center',
                  fontFamily: i >= 3 ? "'Cinzel', serif" : undefined,
                  color: '#5A5050',
                }}>
                  {i < 3 ? MEDALS[i] : `#${i + 1}`}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: '#F0E6D3', marginBottom: '4px' }}>
                    {poem.title}
                  </h3>
                  <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '14px', color: 'rgba(201,168,76,0.5)' }}>
                    by {poem.isAnonymous ? 'Anonymous Soul' : poem.authorName}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', color: '#C9A84C' }}>
                    {poem.likes || 0}
                  </div>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: '9px', letterSpacing: '1px', color: '#5A5050' }}>LOVES</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
