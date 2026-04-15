import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const { user, isAdmin, verifyAdminPassword } = useAuth();
  const navigate = useNavigate();
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [poems, setPoems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPoem, setEditingPoem] = useState(null);
  const [dailyQuote, setDailyQuote] = useState({ text: '', author: '' });
  const [stats, setStats] = useState({});

  function handlePasswordSubmit() {
    if (verifyAdminPassword(passwordInput)) {
      setPasswordError('');
    } else {
      setPasswordError('Wrong password!');
    }
  }

  useEffect(() => {
    if (!isAdmin) return;
    setLoading(true);
    let statusFilter = activeTab === 'pending' ? 'pending' : activeTab === 'published' ? 'approved' : 'rejected';
    const q = query(collection(db, 'poems'), where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setPoems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [isAdmin, activeTab]);

  async function approvePoem(id) {
    await updateDoc(doc(db, 'poems', id), { status: 'approved' });
    toast.success('Poem approved! ✅');
  }

  async function rejectPoem(id) {
    await updateDoc(doc(db, 'poems', id), { status: 'rejected' });
    toast.success('Poem rejected.');
  }

  async function deletePoem(id) {
    if (!window.confirm('Are you sure?')) return;
    await deleteDoc(doc(db, 'poems', id));
    toast.success('Poem deleted.');
  }

  async function togglePin(id, pinned) {
    await updateDoc(doc(db, 'poems', id), { pinned: !pinned });
    toast.success(!pinned ? 'Pinned! 📌' : 'Unpinned.');
  }

  async function toggleFeature(id, featured) {
    await updateDoc(doc(db, 'poems', id), { featuredOnPoetPage: !featured });
    toast.success(!featured ? 'Featured on Poet Page! ⭐' : 'Removed from Poet Page.');
  }

  async function saveEdit() {
    await updateDoc(doc(db, 'poems', editingPoem.id), {
      title: editingPoem.title,
      content: editingPoem.content,
    });
    setEditingPoem(null);
    toast.success('Poem updated! ✏️');
  }

  async function saveDailyQuote() {
    await setDoc(doc(db, 'settings', 'dailyQuote'), dailyQuote);
    toast.success('Daily quote updated! ✦');
  }

  if (!user) {
    return (
      <div style={{ padding: '80px 32px', textAlign: 'center' }}>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", color: '#A09080', fontSize: '18px' }}>
          Please sign in first.
        </p>
        <button className="btn-gold" onClick={() => navigate('/login')} style={{ marginTop: '16px' }}>SIGN IN</button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ padding: '40px 32px', maxWidth: '440px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>RESTRICTED</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '36px', color: '#F0E6D3' }}>Admin Panel</h1>
          <div style={{ width: '40px', height: '1px', background: '#C9A84C', marginTop: '10px' }} />
        </div>
        <div className="glass-card" style={{ padding: '32px' }}>
          <label style={{ display: 'block', fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '2px', color: '#A09080', marginBottom: '8px' }}>
            ADMIN PASSWORD
          </label>
          <input className="input-dark" type="password" value={passwordInput} onChange={e => setPasswordInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handlePasswordSubmit()}
            placeholder="Enter secret password..." style={{ marginBottom: '8px' }} />
          {passwordError && <p style={{ color: '#E74C3C', fontFamily: 'sans-serif', fontSize: '13px', marginBottom: '12px' }}>{passwordError}</p>}
          <button className="btn-gold" onClick={handlePasswordSubmit} style={{ width: '100%', marginTop: '8px' }}>ENTER →</button>
        </div>
      </div>
    );
  }

  const TABS = [
    { id: 'pending', label: '🟡 Pending', color: '#F9A825' },
    { id: 'published', label: '✅ Published', color: '#43A047' },
    { id: 'rejected', label: '❌ Rejected', color: '#E53935' },
    { id: 'quote', label: '✦ Daily Quote', color: '#C9A84C' },
  ];

  return (
    <div style={{ padding: '40px 32px', maxWidth: '900px' }}>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)', marginBottom: '8px' }}>ADMIN</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', color: '#F0E6D3' }}>Control Panel 👑</h1>
        <div style={{ width: '50px', height: '1px', background: 'linear-gradient(90deg, #C9A84C, transparent)', marginTop: '12px' }} />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: '10px 20px', borderRadius: '50px',
            background: activeTab === tab.id ? 'rgba(201,168,76,0.12)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${activeTab === tab.id ? 'rgba(201,168,76,0.3)' : 'rgba(255,255,255,0.06)'}`,
            color: activeTab === tab.id ? '#C9A84C' : '#A09080',
            fontFamily: "'Cormorant Garamond', serif", fontSize: '15px',
            cursor: 'none', transition: 'all 0.2s ease',
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Daily Quote Editor */}
      {activeTab === 'quote' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', color: '#F0E6D3', marginBottom: '20px' }}>
            Set Today's Truth ✦
          </h3>
          <input className="input-dark" value={dailyQuote.text} onChange={e => setDailyQuote(q => ({ ...q, text: e.target.value }))}
            placeholder="Quote text..." style={{ marginBottom: '12px' }} />
          <input className="input-dark" value={dailyQuote.author} onChange={e => setDailyQuote(q => ({ ...q, author: e.target.value }))}
            placeholder="Author name..." style={{ marginBottom: '20px' }} />
          <button className="btn-gold" onClick={saveDailyQuote}>SAVE QUOTE</button>
        </div>
      )}

      {/* Poem Edit Modal */}
      {editingPoem && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(10px)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '600px', padding: '32px' }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: '#F0E6D3', marginBottom: '20px' }}>
              Edit Poem ✏️
            </h3>
            <input className="input-dark" value={editingPoem.title}
              onChange={e => setEditingPoem(p => ({ ...p, title: e.target.value }))}
              style={{ marginBottom: '12px', fontSize: '18px' }} />
            <textarea className="input-dark" value={editingPoem.content}
              onChange={e => setEditingPoem(p => ({ ...p, content: e.target.value }))}
              rows={10} style={{ resize: 'vertical', fontFamily: "'Special Elite', cursive", lineHeight: 1.8, marginBottom: '20px' }} />
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-gold" onClick={saveEdit}>SAVE CHANGES</button>
              <button className="btn-ghost" onClick={() => setEditingPoem(null)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      {/* Poems List */}
      {activeTab !== 'quote' && (
        loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontSize: '18px' }}>
            Loading...
          </div>
        ) : poems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>✨</div>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", color: '#5A5050', fontSize: '18px' }}>
              No {activeTab} poems
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {poems.map(poem => (
              <div key={poem.id} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', color: '#F0E6D3' }}>
                        {poem.title}
                      </h3>
                      {poem.pinned && <span style={{ fontSize: '11px', color: '#C9A84C', fontFamily: "'Cinzel', serif", letterSpacing: '1px' }}>📌 PINNED</span>}
                      {poem.featuredOnPoetPage && <span style={{ fontSize: '11px', color: '#C9A84C', fontFamily: "'Cinzel', serif", letterSpacing: '1px' }}>⭐ FEATURED</span>}
                    </div>
                    <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '14px', color: '#A09080', marginBottom: '8px', fontStyle: 'italic' }}>
                      by {poem.isAnonymous ? '👻 Anonymous' : poem.authorName} · {poem.language} · {poem.tags?.join(', ')}
                    </p>
                    <p style={{ fontFamily: "'Special Elite', cursive", fontSize: '14px', color: '#5A5050', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                      {poem.content?.slice(0, 150)}{poem.content?.length > 150 ? '...' : ''}
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
                  {activeTab === 'pending' && (
                    <>
                      <button onClick={() => approvePoem(poem.id)} style={{
                        padding: '8px 18px', borderRadius: '8px', border: 'none',
                        background: 'rgba(67,160,71,0.2)', color: '#81C784',
                        fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px',
                        cursor: 'none', transition: 'all 0.2s ease',
                      }}>✅ APPROVE</button>
                      <button onClick={() => rejectPoem(poem.id)} style={{
                        padding: '8px 18px', borderRadius: '8px', border: 'none',
                        background: 'rgba(229,57,53,0.15)', color: '#EF9A9A',
                        fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px',
                        cursor: 'none', transition: 'all 0.2s ease',
                      }}>❌ REJECT</button>
                    </>
                  )}
                  {activeTab === 'published' && (
                    <>
                      <button onClick={() => setEditingPoem(poem)} style={{
                        padding: '8px 18px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)',
                        background: 'transparent', color: '#A09080',
                        fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px', cursor: 'none',
                      }}>✏️ EDIT</button>
                      <button onClick={() => togglePin(poem.id, poem.pinned)} style={{
                        padding: '8px 18px', borderRadius: '8px', border: '1px solid rgba(201,168,76,0.2)',
                        background: poem.pinned ? 'rgba(201,168,76,0.15)' : 'transparent',
                        color: '#C9A84C', fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px', cursor: 'none',
                      }}>{poem.pinned ? '📌 UNPIN' : '📌 PIN'}</button>
                      <button onClick={() => toggleFeature(poem.id, poem.featuredOnPoetPage)} style={{
                        padding: '8px 18px', borderRadius: '8px', border: '1px solid rgba(201,168,76,0.2)',
                        background: poem.featuredOnPoetPage ? 'rgba(201,168,76,0.15)' : 'transparent',
                        color: '#C9A84C', fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px', cursor: 'none',
                      }}>{poem.featuredOnPoetPage ? '⭐ UNFEATURE' : '⭐ FEATURE'}</button>
                    </>
                  )}
                  <button onClick={() => deletePoem(poem.id)} style={{
                    padding: '8px 18px', borderRadius: '8px', border: 'none',
                    background: 'rgba(229,57,53,0.1)', color: '#EF9A9A',
                    fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '1px', cursor: 'none',
                  }}>🗑️ DELETE</button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
