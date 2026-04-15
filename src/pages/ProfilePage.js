import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BadgeDisplay, StreakBadge, BADGES } from '../components/Gamification';
import PoemCard from '../components/PoemCard';

export default function ProfilePage() {
  const { user, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [myPoems, setMyPoems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function fetchMyPoems() {
      try {
        const q = query(
          collection(db, 'poems'),
          where('authorId', '==', user.uid),
          where('status', '==', 'approved'),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setMyPoems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    fetchMyPoems();
  }, [user]);

  if (!user) return (
    <div style={{ padding: '80px 32px', textAlign: 'center' }}>
      <button className="btn-gold" onClick={() => navigate('/login')}>SIGN IN</button>
    </div>
  );

  const totalLikes = myPoems.reduce((sum, p) => sum + (p.likes || 0), 0);
  const earnedBadges = BADGES.filter(b => userProfile?.badges?.includes(b.id));

  return (
    <div style={{ padding: '40px 32px', maxWidth: '800px' }}>
      {/* Profile Header */}
      <div className="glass-card" style={{ padding: '36px', marginBottom: '32px', display: 'flex', gap: '28px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <img src={user.photoURL} alt="" style={{
            width: '90px', height: '90px', borderRadius: '50%',
            border: '2px solid rgba(201,168,76,0.4)', objectFit: 'cover',
          }} />
          <div style={{
            position: 'absolute', bottom: '0', right: '0',
            width: '26px', height: '26px', borderRadius: '50%',
            background: '#0A0A14', border: '1px solid rgba(201,168,76,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px',
          }}>
            {userProfile?.role === 'poet' ? '✍️' : userProfile?.role === 'both' ? '✨' : '📖'}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', color: '#F0E6D3', marginBottom: '4px' }}>
            {userProfile?.displayName || user.displayName}
          </h2>
          {userProfile?.bio && (
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '16px', color: '#A09080', marginBottom: '12px' }}>
              "{userProfile.bio}"
            </p>
          )}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
            <StreakBadge streak={userProfile?.streak || 0} />
            {userProfile?.favTag && (
              <span style={{
                padding: '6px 14px', borderRadius: '50px',
                background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)',
                fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '1px', color: '#C9A84C',
              }}>{userProfile.favTag}</span>
            )}
          </div>
          <BadgeDisplay badges={userProfile?.badges || []} />
        </div>

        <button onClick={logout} className="btn-ghost" style={{ padding: '8px 16px', fontSize: '11px' }}>
          Sign Out
        </button>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '32px' }}>
        {[
          { label: 'POEMS', value: myPoems.length, icon: '📝' },
          { label: 'LOVES', value: totalLikes, icon: '❤️' },
          { label: 'STREAK', value: `${userProfile?.streak || 0}d`, icon: '🔥' },
        ].map((s, i) => (
          <div key={i} className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', marginBottom: '6px' }}>{s.icon}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: '#C9A84C' }}>{s.value}</div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '9px', letterSpacing: '2px', color: '#5A5050', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Badges Showcase */}
      {earnedBadges.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '3px', color: 'rgba(201,168,76,0.5)', marginBottom: '16px' }}>
            🏅 MY BADGES
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {earnedBadges.map(badge => (
              <div key={badge.id} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 16px', borderRadius: '12px',
                background: `${badge.color}10`, border: `1px solid ${badge.color}25`,
              }}>
                <span style={{ fontSize: '22px' }}>{badge.icon}</span>
                <div>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px', color: badge.color }}>{badge.label}</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '12px', color: '#5A5050' }}>{badge.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Poems */}
      <div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '3px', color: 'rgba(201,168,76,0.5)', marginBottom: '16px' }}>
          ✍️ MY VERSES
        </div>
        {loading ? (
          <div style={{ color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic' }}>Loading...</div>
        ) : myPoems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#5A5050' }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>✍️</div>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '16px', marginBottom: '16px' }}>
              Abhi koi poem nahi hai...
            </p>
            <button className="btn-gold" onClick={() => navigate('/write')}>WRITE YOUR FIRST →</button>
          </div>
        ) : (
          <div style={{ columns: '300px', columnGap: '20px' }}>
            {myPoems.map((poem, i) => (
              <div key={poem.id} style={{ breakInside: 'avoid', marginBottom: '20px' }} className="fade-up">
                <PoemCard poem={poem} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
