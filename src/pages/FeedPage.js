import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, orderBy, onSnapshot, limit, startAfter, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import PoemCard from '../components/PoemCard';
import DailyQuote from '../components/DailyQuote';

const TAGS = ['All', '#Stoic', '#Dard', '#Love', '#Ishq', '#RealityCheck', '#LateNight', '#Toota', '#Zindagi'];
const LANGS = ['All', 'Hindi', 'English', 'Hinglish'];

export default function FeedPage() {
  const [poems, setPoems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState('All');
  const [activeLang, setActiveLang] = useState('All');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    let q = query(
      collection(db, 'poems'),
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );

    const unsub = onSnapshot(q, (snap) => {
      let data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      if (activeTag !== 'All') data = data.filter(p => p.tags?.includes(activeTag));
      if (activeLang !== 'All') data = data.filter(p => p.language === activeLang);
      if (search.trim()) {
        const s = search.toLowerCase();
        data = data.filter(p =>
          p.title?.toLowerCase().includes(s) ||
          p.authorName?.toLowerCase().includes(s) ||
          p.content?.toLowerCase().includes(s)
        );
      }
      setPoems(data);
      setLoading(false);
    });
    return unsub;
  }, [activeTag, activeLang, search]);

  // Split poems into 2-3 columns for masonry
  const col1 = poems.filter((_, i) => i % 3 === 0);
  const col2 = poems.filter((_, i) => i % 3 === 1);
  const col3 = poems.filter((_, i) => i % 3 === 2);

  return (
    <div style={{ padding: '40px 32px', maxWidth: '1200px' }}>
      {/* Daily Quote */}
      <DailyQuote />

      {/* Search */}
      <div style={{ marginBottom: '28px', position: 'relative' }}>
        <span style={{
          position: 'absolute', left: '16px', top: '50%',
          transform: 'translateY(-50%)', color: '#5A5050', fontSize: '16px',
        }}>🔍</span>
        <input className="input-dark"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search poems, poets, words..."
          style={{ paddingLeft: '44px' }}
        />
      </div>

      {/* Tag Filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {TAGS.map(tag => (
          <button key={tag} onClick={() => setActiveTag(tag)} style={{
            padding: '7px 16px', borderRadius: '50px',
            background: activeTag === tag ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${activeTag === tag ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
            color: activeTag === tag ? '#C9A84C' : '#A09080',
            fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
            cursor: 'none', transition: 'all 0.2s ease',
          }}>{tag}</button>
        ))}
      </div>

      {/* Language Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '36px' }}>
        {LANGS.map(lang => (
          <button key={lang} onClick={() => setActiveLang(lang)} style={{
            padding: '5px 14px', borderRadius: '50px',
            background: activeLang === lang ? 'rgba(201,168,76,0.08)' : 'transparent',
            border: `1px solid ${activeLang === lang ? 'rgba(201,168,76,0.2)' : 'transparent'}`,
            color: activeLang === lang ? '#C9A84C' : '#5A5050',
            fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '1px',
            cursor: 'none', transition: 'all 0.2s ease',
          }}>{lang}</button>
        ))}
      </div>

      {/* Poems count */}
      {!loading && (
        <div style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
          color: '#5A5050', marginBottom: '28px', fontStyle: 'italic',
        }}>
          {poems.length} poem{poems.length !== 1 ? 's' : ''} in the universe ✨
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <div style={{ display: 'flex', gap: '20px' }}>
          {[1, 2, 3].map(col => (
            <div key={col} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[1, 2].map(i => (
                <div key={i} style={{
                  height: `${160 + (i * 80)}px`, borderRadius: '16px',
                  background: 'rgba(255,255,255,0.03)',
                  animation: 'shimmer 1.5s ease infinite',
                  animationDelay: `${i * 0.2}s`,
                }} />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Masonry Grid */}
      {!loading && poems.length > 0 && (
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          {[col1, col2, col3].map((col, ci) => (
            <div key={ci} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {col.map((poem, pi) => (
                <div key={poem.id} style={{ animationDelay: `${(ci * 3 + pi) * 0.07}s` }} className="fade-up">
                  <PoemCard poem={poem} />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && poems.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🌾</div>
          <p style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '24px', color: '#5A5050', marginBottom: '8px',
          }}>No poems found...</p>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '16px', color: '#3A3040', marginBottom: '24px', fontStyle: 'italic',
          }}>
            {search ? 'Try different words...' : 'Be the first to share a poem'}
          </p>
          <button className="btn-gold" onClick={() => navigate('/write')}>
            WRITE THE FIRST POEM
          </button>
        </div>
      )}
    </div>
  );
}
