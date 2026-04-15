import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase/config';
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, serverTimestamp, doc, updateDoc, getDocs
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.uid),
      orderBy('lastMessageAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setConversations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!selectedConv) return;
    const q = query(
      collection(db, 'messages'),
      where('conversationId', '==', selectedConv.id),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });
    return unsub;
  }, [selectedConv]);

  async function sendMessage() {
    if (!newMsg.trim() || !selectedConv) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'messages'), {
        conversationId: selectedConv.id,
        senderId: user.uid,
        senderName: userProfile?.displayName || user.displayName,
        senderPhoto: user.photoURL,
        text: newMsg.trim(),
        createdAt: serverTimestamp(),
        seen: false,
      });
      await updateDoc(doc(db, 'conversations', selectedConv.id), {
        lastMessage: newMsg.trim(),
        lastMessageAt: serverTimestamp(),
        lastSenderId: user.uid,
      });
      setNewMsg('');
    } catch (err) { toast.error('Message send nahi ho saka.'); }
    setSending(false);
  }

  if (!user) return (
    <div style={{ padding: '80px 32px', textAlign: 'center' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>💌</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', color: '#F0E6D3', marginBottom: '12px' }}>Sign in to chat</h2>
      <button className="btn-gold" onClick={() => navigate('/login')}>SIGN IN</button>
    </div>
  );

  return (
    <div style={{ padding: '0', maxWidth: '1000px', display: 'flex', height: 'calc(100vh - 0px)', overflow: 'hidden' }}>
      {/* Conversations Sidebar */}
      <div style={{
        width: '280px', flexShrink: 0,
        borderRight: '1px solid rgba(201,168,76,0.08)',
        display: 'flex', flexDirection: 'column',
        height: '100%', overflow: 'hidden',
      }}>
        <div style={{ padding: '28px 20px 16px', borderBottom: '1px solid rgba(201,168,76,0.06)' }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '3px', color: 'rgba(201,168,76,0.5)', marginBottom: '4px' }}>
            WHISPERS
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: '#F0E6D3' }}>💌 Messages</h2>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 8px' }}>
          {loading ? (
            <div style={{ padding: '20px', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '15px', textAlign: 'center' }}>
              Loading...
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '15px' }}>
              Koi message nahi abhi...
            </div>
          ) : (
            conversations.map(conv => {
              const otherName = conv.participantNames?.find(n => n !== (userProfile?.displayName || user.displayName)) || 'Unknown';
              const otherPhoto = conv.participantPhotos?.find((_, i) => conv.participants[i] !== user.uid);
              const active = selectedConv?.id === conv.id;
              return (
                <button key={conv.id} onClick={() => setSelectedConv(conv)} style={{
                  width: '100%', padding: '14px 12px', borderRadius: '12px',
                  background: active ? 'rgba(201,168,76,0.08)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(201,168,76,0.2)' : 'transparent'}`,
                  cursor: 'none', textAlign: 'left', display: 'flex', gap: '12px',
                  alignItems: 'center', transition: 'all 0.2s ease', marginBottom: '4px',
                }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: 'rgba(201,168,76,0.1)', overflow: 'hidden', flexShrink: 0,
                    border: '1px solid rgba(201,168,76,0.2)',
                  }}>
                    {otherPhoto
                      ? <img src={otherPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🌙</div>
                    }
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#F0E6D3', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {otherName}
                    </div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '13px', color: '#5A5050', fontStyle: 'italic', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {conv.lastMessage || '...'}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {selectedConv ? (
          <>
            {/* Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(201,168,76,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', color: '#F0E6D3' }}>
                {selectedConv.participantNames?.find(n => n !== (userProfile?.displayName || user.displayName)) || 'Chat'}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {messages.map(msg => {
                const isMe = msg.senderId === user.uid;
                return (
                  <div key={msg.id} style={{
                    display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start',
                    gap: '10px', alignItems: 'flex-end',
                  }}>
                    {!isMe && msg.senderPhoto && (
                      <img src={msg.senderPhoto} alt="" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                    )}
                    <div style={{ maxWidth: '65%' }}>
                      <div style={{
                        padding: '12px 16px', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: isMe ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${isMe ? 'rgba(201,168,76,0.25)' : 'rgba(255,255,255,0.06)'}`,
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: '16px', color: '#D0C4B0', lineHeight: 1.6,
                      }}>
                        {msg.text}
                      </div>
                      <div style={{ fontFamily: 'sans-serif', fontSize: '11px', color: '#3A3040', marginTop: '4px', textAlign: isMe ? 'right' : 'left' }}>
                        {msg.createdAt ? formatDistanceToNow(new Date(msg.createdAt.seconds * 1000), { addSuffix: true }) : ''}
                        {isMe && <span style={{ marginLeft: '6px' }}>✓✓</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(201,168,76,0.06)', display: 'flex', gap: '12px' }}>
              <input
                className="input-dark"
                value={newMsg}
                onChange={e => setNewMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Kuch likho..."
                style={{ flex: 1 }}
              />
              <button className="btn-gold" onClick={sendMessage} disabled={sending || !newMsg.trim()} style={{ padding: '12px 20px' }}>
                {sending ? '...' : '→'}
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#5A5050' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💌</div>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', fontStyle: 'italic' }}>
              Koi conversation select karo...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
