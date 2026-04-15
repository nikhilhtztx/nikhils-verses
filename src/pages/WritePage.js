import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const TAGS = ['#Stoic', '#Dard', '#Love', '#Ishq', '#RealityCheck', '#LateNight', '#Toota', '#Zindagi'];
const LANGS = ['Hindi', 'English', 'Hinglish'];
const MOODS = [
  { id: 'dark', icon: '🌑', label: 'Dark' },
  { id: 'sunset', icon: '🌅', label: 'Sunset' },
  { id: 'ocean', icon: '🌊', label: 'Ocean' },
  { id: 'forest', icon: '🌿', label: 'Forest' },
  { id: 'winter', icon: '❄️', label: 'Winter' },
  { id: 'fire', icon: '🔥', label: 'Fire' },
];
const FONTS = [
  { id: 'typewriter', icon: '✒️', label: 'Typewriter' },
  { id: 'calligraphy', icon: '📜', label: 'Calligraphy' },
  { id: 'handwritten', icon: '🖊️', label: 'Handwritten' },
  { id: 'editorial', icon: '📰', label: 'Editorial' },
];

export default function WritePage() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', content: '', tags: [],
    language: 'Hindi', mood: 'dark', fontStyle: 'typewriter',
    isAnonymous: false,
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!user) {
    return (
      <div style={{ padding: '40px 32px', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔐</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', color: '#F0E6D3', marginBottom: '12px' }}>
          Sign in to write
        </h2>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", color: '#A09080', marginBottom: '24px', fontStyle: 'italic' }}>
          Apni kavita duniya ke saath share karo...
        </p>
        <button className="btn-gold" onClick={() => navigate('/login')}>SIGN IN</button>
      </div>
    );
  }

  function toggleTag(tag) {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));
  }

  async function handleSubmit() {
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title aur poem dono chahiye!');
      return;
    }
    setLoading(true);
    try {
      const now = new Date();
      const hours = now.getHours();
      const mins = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const h12 = hours % 12 || 12;

      await addDoc(collection(db, 'poems'), {
        title: form.title.trim(),
        content: form.content.trim(),
        tags: form.tags,
        language: form.language,
        mood: form.mood,
        fontStyle: form.fontStyle,
        isAnonymous: form.isAnonymous,
        authorId: user.uid,
        authorName: form.isAnonymous ? 'Anonymous' : (userProfile?.displayName || user.displayName),
        authorPhoto: form.isAnonymous ? null : user.photoURL,
        status: 'pending',
        likes: 0,
        likedBy: [],
        commentCount: 0,
        views: 0,
        writtenAt: `${h12}:${mins} ${ampm}`,
        createdAt: serverTimestamp(),
        pinned: false,
        featuredOnPoetPage: false,
      });
      setSubmitted(true);
      toast.success('Poem submitted! Approval ka intezaar karo ✨');
    } catch (err) {
      toast.error('Kuch galat hua. Dobara try karo.');
    }
    setLoading(false);
  }

  if (submitted) {
    return (
      <div style={{ padding: '80px 32px', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px', animation: 'float 3s ease infinite' }}>✨</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '36px', color: '#C9A84C', marginBottom: '12px' }}>
          Submitted!
        </h2>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', color: '#A09080', marginBottom: '8px', fontStyle: 'italic' }}>
          Tumhari kavita approval ke liye bheji gayi hai...
        </p>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '15px', color: '#5A5050', marginBottom: '32px' }}>
          Approve hone ke baad website pe live ho jaayegi 🌙
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-gold" onClick={() => { setSubmitted(false); setForm({ title: '', content: '', tags: [], language: 'Hindi', mood: 'dark', fontStyle: 'typewriter', isAnonymous: false }); }}>
            WRITE ANOTHER
          </button>
          <button className="btn-ghost" onClick={() => navigate('/')}>
            VIEW FEED
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 32px', maxWidth: '760px' }}>
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>
          SHARE YOUR VERSE
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', color: '#F0E6D3' }}>
          Write a Poem
        </h1>
        <div style={{ width: '50px', height: '1px', background: 'linear-gradient(90deg, #C9A84C, transparent)', marginTop: '12px' }} />
      </div>

      {/* Title */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '8px' }}>TITLE</label>
        <input className="input-dark" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Apni kavita ka naam..." style={{ fontSize: '20px' }} />
      </div>

      {/* Content */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '8px' }}>YOUR POEM</label>
        <textarea className="input-dark poem-text" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Alfaaz yahan barastey hain..." rows={12} style={{ resize: 'vertical', lineHeight: 1.9, fontSize: '17px', fontFamily: "'Special Elite', cursive" }} />
      </div>

      {/* Language */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '12px' }}>LANGUAGE</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          {LANGS.map(l => (
            <button key={l} onClick={() => setForm(f => ({ ...f, language: l }))} style={{
              padding: '8px 20px', borderRadius: '50px',
              background: form.language === l ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${form.language === l ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
              color: form.language === l ? '#C9A84C' : '#A09080',
              fontFamily: "'Cormorant Garamond', serif", fontSize: '15px', cursor: 'none',
              transition: 'all 0.2s ease',
            }}>{l}</button>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '12px' }}>MOOD TAGS</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {TAGS.map(tag => (
            <button key={tag} onClick={() => toggleTag(tag)} style={{
              padding: '7px 16px', borderRadius: '50px',
              background: form.tags.includes(tag) ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${form.tags.includes(tag) ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
              color: form.tags.includes(tag) ? '#C9A84C' : '#A09080',
              fontFamily: "'Cormorant Garamond', serif", fontSize: '14px', cursor: 'none',
              transition: 'all 0.2s ease',
            }}>{tag}</button>
          ))}
        </div>
      </div>

      {/* Mood Background */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '12px' }}>BACKGROUND MOOD</label>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {MOODS.map(m => (
            <button key={m.id} onClick={() => setForm(f => ({ ...f, mood: m.id }))} style={{
              padding: '10px 16px', borderRadius: '12px', textAlign: 'center',
              background: form.mood === m.id ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${form.mood === m.id ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
              color: form.mood === m.id ? '#C9A84C' : '#A09080',
              cursor: 'none', transition: 'all 0.2s ease', minWidth: '80px',
            }}>
              <div style={{ fontSize: '20px', marginBottom: '4px' }}>{m.icon}</div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: '9px', letterSpacing: '1px' }}>{m.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Font Style */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '12px' }}>FONT STYLE</label>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {FONTS.map(f => (
            <button key={f.id} onClick={() => setForm(frm => ({ ...frm, fontStyle: f.id }))} style={{
              padding: '10px 16px', borderRadius: '12px', textAlign: 'center',
              background: form.fontStyle === f.id ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${form.fontStyle === f.id ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.06)'}`,
              color: form.fontStyle === f.id ? '#C9A84C' : '#A09080',
              cursor: 'none', transition: 'all 0.2s ease', minWidth: '100px',
            }}>
              <div style={{ fontSize: '18px', marginBottom: '4px' }}>{f.icon}</div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: '9px', letterSpacing: '1px' }}>{f.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Anonymous toggle */}
      <div style={{ marginBottom: '36px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <button onClick={() => setForm(f => ({ ...f, isAnonymous: !f.isAnonymous }))} style={{
          width: '48px', height: '26px', borderRadius: '13px', border: 'none',
          background: form.isAnonymous ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.1)',
          cursor: 'none', position: 'relative', transition: 'background 0.3s ease',
        }}>
          <div style={{
            position: 'absolute', top: '3px',
            left: form.isAnonymous ? '25px' : '3px',
            width: '20px', height: '20px', borderRadius: '50%',
            background: form.isAnonymous ? '#C9A84C' : '#5A5050',
            transition: 'all 0.3s ease',
          }} />
        </button>
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#A09080' }}>
            👻 Post Anonymously
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '13px', color: '#5A5050' }}>
            Tumhara naam nahi dikhega
          </div>
        </div>
      </div>

      {/* Submit */}
      <button className="btn-gold" onClick={handleSubmit} disabled={loading} style={{ padding: '16px 48px', fontSize: '13px' }}>
        {loading ? 'SUBMITTING...' : 'SUBMIT FOR APPROVAL →'}
      </button>
    </div>
  );
}
