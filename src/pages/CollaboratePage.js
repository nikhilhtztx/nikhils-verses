import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function CollaboratePage() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [poems, setPoems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newPoem, setNewPoem] = useState({ title: '', firstLine: '', theme: '' });
  const [selectedPoem, setSelectedPoem] = useState(null);
  const [newLine, setNewLine] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'collaborative'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setPoems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  async function createPoem() {
    if (!newPoem.title || !newPoem.firstLine) { toast.error('Title aur pehli line chahiye!'); return; }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'collaborative'), {
        title: newPoem.title,
        theme: newPoem.theme,
        lines: [{
          text: newPoem.firstLine,
          authorId: user.uid,
          authorName: userProfile?.displayName || user.displayName,
          authorPhoto: user.photoURL,
          status: 'approved',
          createdAt: new Date().toISOString(),
        }],
        creatorId: user.uid,
        creatorName: userProfile?.displayName || user.displayName,
        creatorPhoto: user.photoURL,
        isOpen: true,
        createdAt: serverTimestamp(),
        lineCount: 1,
      });
      setNewPoem({ title: '', firstLine: '', theme: '' });
      setShowCreate(false);
      toast.success('Collaborative poem shuru ho gayi! 🤝');
    } catch (err) { toast.error('Kuch galat hua.'); }
    setSubmitting(false);
  }

  async function addLine() {
    if (!newLine.trim()) return;
    if (!user) { navigate('/login'); return; }
    setSubmitting(true);
    try {
      const isCreator = selectedPoem.creatorId === user.uid;
      const lineObj = {
        text: newLine.trim(),
        authorId: user.uid,
        authorName: userProfile?.displayName || user.displayName,
        authorPhoto: user.photoURL,
        status: isCreator ? 'approved' : 'pending',
        createdAt: new Date().toISOString(),
      };
      await updateDoc(doc(db, 'collaborative', selectedPoem.id), {
        lines: arrayUnion(lineObj),
        lineCount: (selectedPoem.lineCount || 1) + 1,
      });
      setNewLine('');
      toast.success(isCreator ? 'Line added! ✨' : 'Line submitted for approval! 🌙');
    } catch (err) { toast.error('Kuch galat hua.'); }
    setSubmitting(false);
  }

  return (
    <div style={{ padding: '40px 32px', maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>TOGETHER</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', color: '#F0E6D3' }}>Collaborate 🤝</h1>
          <div style={{ width: '50px', height: '1px', background: 'linear-gradient(90deg, #C9A84C, transparent)', marginTop: '12px' }} />
        </div>
        {user && (
          <button className="btn-gold" onClick={() => setShowCreate(true)}>+ START A POEM</button>
        )}
      </div>

      {/* Create New Poem Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '540px', padding: '36px' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', color: '#F0E6D3', marginBottom: '24px' }}>Start a Poem 🌙</h2>
            <input className="input-dark" value={newPoem.title} onChange={e => setNewPoem(p => ({ ...p, title: e.target.value }))} placeholder="Poem ka naam..." style={{ marginBottom: '12px' }} />
            <input className="input-dark" value={newPoem.theme} onChange={e => setNewPoem(p => ({ ...p, theme: e.target.value }))} placeholder="Theme (optional) — jaise: dard, raat, ishq..." style={{ marginBottom: '12px' }} />
            <textarea className="input-dark" value={newPoem.firstLine} onChange={e => setNewPoem(p => ({ ...p, firstLine: e.target.value }))} placeholder="Pehli line likho..." rows={3} style={{ resize: 'none', fontFamily: "'Special Elite', cursive", lineHeight: 1.8, marginBottom: '20px' }} />
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-gold" onClick={createPoem} disabled={submitting}>
                {submitting ? 'CREATING...' : 'START POEM →'}
              </button>
              <button className="btn-ghost" onClick={() => setShowCreate(false)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Line Modal */}
      {selectedPoem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '640px', padding: '36px', maxHeight: '80vh', overflow: 'auto' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '26px', color: '#F0E6D3', marginBottom: '4px' }}>{selectedPoem.title}</h2>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '14px', color: 'rgba(201,168,76,0.5)', marginBottom: '24px', fontStyle: 'italic' }}>
              by {selectedPoem.creatorName} · {selectedPoem.lineCount} lines
            </p>

            {/* Existing lines */}
            <div style={{ marginBottom: '24px', padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', borderLeft: '2px solid rgba(201,168,76,0.2)' }}>
              {selectedPoem.lines?.filter(l => l.status === 'approved').map((line, i) => (
                <div key={i} style={{ marginBottom: '10px' }}>
                  <p style={{ fontFamily: "'Special Elite', cursive", fontSize: '16px', color: '#D0C4B0', lineHeight: 1.8 }}>{line.text}</p>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '12px', color: '#5A5050', fontStyle: 'italic' }}>— {line.authorName}</span>
                </div>
              ))}
            </div>

            {selectedPoem.isOpen && user && (
              <>
                <textarea className="input-dark" value={newLine} onChange={e => setNewLine(e.target.value)} placeholder="Agli line likho..." rows={3} style={{ resize: 'none', fontFamily: "'Special Elite', cursive", lineHeight: 1.8, marginBottom: '16px' }} />
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-gold" onClick={addLine} disabled={submitting}>
                    {submitting ? 'ADDING...' : 'ADD LINE →'}
                  </button>
                  <button className="btn-ghost" onClick={() => setSelectedPoem(null)}>CLOSE</button>
                </div>
              </>
            )}
            {!selectedPoem.isOpen && (
              <div style={{ textAlign: 'center', padding: '16px', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic' }}>
                This poem is closed for new lines 🔒
              </div>
            )}
            {!user && (
              <button className="btn-ghost" onClick={() => navigate('/login')} style={{ width: '100%', marginTop: '8px' }}>SIGN IN TO ADD A LINE</button>
            )}
          </div>
        </div>
      )}

      {/* Poems Grid */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ height: '140px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', animation: 'shimmer 1.5s ease infinite' }} />
          ))}
        </div>
      ) : poems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤝</div>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: '#5A5050', marginBottom: '8px' }}>No collaborative poems yet</p>
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', color: '#3A3040', marginBottom: '24px' }}>Pehli poem shuru karo!</p>
          {user && <button className="btn-gold" onClick={() => setShowCreate(true)}>START THE FIRST ONE →</button>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {poems.map((poem, i) => (
            <div key={poem.id} className="glass-card fade-up" style={{ padding: '24px', animationDelay: `${i * 0.07}s`, cursor: 'none' }}
              onClick={() => setSelectedPoem(poem)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', color: '#F0E6D3', marginBottom: '6px' }}>{poem.title}</h3>
                  <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '14px', color: 'rgba(201,168,76,0.6)' }}>
                    by {poem.creatorName} · {poem.lineCount || 1} lines
                    {poem.theme && ` · ${poem.theme}`}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    padding: '4px 12px', borderRadius: '50px',
                    background: poem.isOpen ? 'rgba(67,160,71,0.15)' : 'rgba(100,100,120,0.15)',
                    border: `1px solid ${poem.isOpen ? 'rgba(67,160,71,0.3)' : 'rgba(100,100,120,0.2)'}`,
                    color: poem.isOpen ? '#81C784' : '#5A5050',
                    fontFamily: "'Cinzel', serif", fontSize: '9px', letterSpacing: '1px',
                  }}>{poem.isOpen ? '✦ OPEN' : 'CLOSED'}</span>
                </div>
              </div>
              {poem.lines?.[0] && (
                <p style={{ fontFamily: "'Special Elite', cursive", fontSize: '15px', color: '#5A5050', marginTop: '14px', fontStyle: 'italic', lineHeight: 1.7 }}>
                  "{poem.lines[0].text}..."
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
