import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

function StatCard({ icon, label, value, sub, accent = '#C9A84C' }) {
  return (
    <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '32px', color: accent, fontWeight: 700, lineHeight: 1 }}>
        {value?.toLocaleString() || '0'}
      </div>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#5A5050', marginTop: '6px' }}>
        {label}
      </div>
      {sub && <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '13px', color: '#5A5050', marginTop: '4px', fontStyle: 'italic' }}>{sub}</div>}
    </div>
  );
}

export default function StatsPage() {
  const [stats, setStats] = useState({
    totalPoems: 0, pendingPoems: 0, totalLikes: 0,
    totalComments: 0, totalUsers: 0, totalViews: 0,
    topPoems: [], recentUsers: [], tagStats: {},
    langStats: {}, moodStats: {}, anonCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [
          approvedSnap, pendingSnap, commentSnap, userSnap, topPoemsSnap, allPoemsSnap
        ] = await Promise.all([
          getDocs(query(collection(db, 'poems'), where('status', '==', 'approved'))),
          getDocs(query(collection(db, 'poems'), where('status', '==', 'pending'))),
          getDocs(collection(db, 'comments')),
          getDocs(collection(db, 'users')),
          getDocs(query(collection(db, 'poems'), where('status', '==', 'approved'), orderBy('likes', 'desc'), limit(5))),
          getDocs(collection(db, 'poems')),
        ]);

        const approved = approvedSnap.docs.map(d => d.data());
        const allPoems = allPoemsSnap.docs.map(d => d.data());
        const users = userSnap.docs.map(d => d.data());

        // Aggregate stats
        const totalLikes = approved.reduce((sum, p) => sum + (p.likes || 0), 0);
        const totalViews = approved.reduce((sum, p) => sum + (p.views || 0), 0);
        const anonCount = allPoems.filter(p => p.isAnonymous).length;

        // Tag distribution
        const tagStats = {};
        approved.forEach(p => p.tags?.forEach(t => { tagStats[t] = (tagStats[t] || 0) + 1; }));

        // Language distribution
        const langStats = {};
        approved.forEach(p => { if (p.language) langStats[p.language] = (langStats[p.language] || 0) + 1; });

        // Mood distribution
        const moodStats = {};
        approved.forEach(p => { if (p.mood) moodStats[p.mood] = (moodStats[p.mood] || 0) + 1; });

        setStats({
          totalPoems: approvedSnap.size,
          pendingPoems: pendingSnap.size,
          totalLikes,
          totalComments: commentSnap.size,
          totalUsers: userSnap.size,
          totalViews,
          anonCount,
          topPoems: topPoemsSnap.docs.map(d => ({ id: d.id, ...d.data() })),
          recentUsers: users.slice(-5).reverse(),
          tagStats, langStats, moodStats,
        });
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) return (
    <div style={{ padding: '40px 32px', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', fontStyle: 'italic' }}>
      Loading stats...
    </div>
  );

  const topTag = Object.entries(stats.tagStats).sort(([,a],[,b]) => b-a)[0];
  const topLang = Object.entries(stats.langStats).sort(([,a],[,b]) => b-a)[0];
  const topMood = Object.entries(stats.moodStats).sort(([,a],[,b]) => b-a)[0];

  return (
    <div style={{ padding: '40px 32px', maxWidth: '900px' }}>
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>
          ANALYTICS
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', color: '#F0E6D3' }}>Stats Dashboard 📊</h1>
        <div style={{ width: '50px', height: '1px', background: 'linear-gradient(90deg, #C9A84C, transparent)', marginTop: '12px' }} />
      </div>

      {/* Main Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px', marginBottom: '36px' }}>
        <StatCard icon="📝" label="POEMS LIVE" value={stats.totalPoems} />
        <StatCard icon="🟡" label="PENDING" value={stats.pendingPoems} accent="#F9A825" />
        <StatCard icon="❤️" label="TOTAL LOVES" value={stats.totalLikes} accent="#E74C3C" />
        <StatCard icon="💬" label="COMMENTS" value={stats.totalComments} accent="#0891B2" />
        <StatCard icon="👥" label="READERS" value={stats.totalUsers} accent="#16A34A" />
        <StatCard icon="👁️" label="TOTAL VIEWS" value={stats.totalViews} accent="#AB47BC" />
        <StatCard icon="👻" label="ANON POSTS" value={stats.anonCount} accent="#D8B4FE" />
        <StatCard icon="📊" label="AVG LIKES" value={stats.totalPoems ? Math.round(stats.totalLikes / stats.totalPoems) : 0} sub="per poem" />
      </div>

      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '36px' }}>
        {[
          { label: 'MOST USED TAG', value: topTag?.[0] || 'N/A', count: topTag?.[1] || 0, icon: '🏷️' },
          { label: 'TOP LANGUAGE', value: topLang?.[0] || 'N/A', count: topLang?.[1] || 0, icon: '🌐' },
          { label: 'FAVE MOOD', value: topMood?.[0] || 'N/A', count: topMood?.[1] || 0, icon: '🎨' },
        ].map((item, i) => (
          <div key={i} className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', marginBottom: '6px' }}>{item.icon}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', color: '#C9A84C', marginBottom: '4px' }}>
              {item.value}
            </div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '9px', letterSpacing: '2px', color: '#5A5050' }}>
              {item.label}
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '13px', color: '#3A3040', marginTop: '4px' }}>
              {item.count} poems
            </div>
          </div>
        ))}
      </div>

      {/* Top Poems */}
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '3px', color: 'rgba(201,168,76,0.5)', marginBottom: '16px' }}>
          🏆 MOST LOVED POEMS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {stats.topPoems.map((poem, i) => (
            <div key={poem.id} className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: '16px', color: '#5A5050', minWidth: '32px' }}>
                {['🥇','🥈','🥉','#4','#5'][i]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '17px', color: '#F0E6D3' }}>{poem.title}</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '13px', color: '#5A5050' }}>
                  by {poem.isAnonymous ? 'Anonymous' : poem.authorName}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', color: '#C9A84C' }}>{poem.likes || 0}</div>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: '9px', color: '#5A5050', letterSpacing: '1px' }}>LOVES</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tag Distribution */}
      <div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '3px', color: 'rgba(201,168,76,0.5)', marginBottom: '16px' }}>
          🏷️ TAG DISTRIBUTION
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {Object.entries(stats.tagStats).sort(([,a],[,b]) => b-a).map(([tag, count]) => (
            <div key={tag} style={{
              padding: '8px 16px', borderRadius: '50px',
              background: 'rgba(201,168,76,0.08)',
              border: '1px solid rgba(201,168,76,0.15)',
              display: 'flex', gap: '8px', alignItems: 'center',
            }}>
              <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '15px', color: '#C9A84C' }}>{tag}</span>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: '10px', color: '#5A5050' }}>{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
