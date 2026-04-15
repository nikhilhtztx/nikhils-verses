import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, serverTimestamp, doc, updateDoc, increment, deleteDoc
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function CommentsSection({ poemId, isAdmin }) {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [likedComments, setLikedComments] = useState(new Set());

  useEffect(() => {
    const q = query(
      collection(db, 'comments'),
      where('poemId', '==', poemId),
      where('parentId', '==', null),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setComments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [poemId]);

  async function postComment(parentId = null, content = text, anon = isAnon) {
    if (!user) { navigate('/login'); return; }
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'comments'), {
        poemId,
        parentId: parentId || null,
        text: content.trim(),
        authorId: user.uid,
        authorName: anon ? 'Anonymous' : (userProfile?.displayName || user.displayName),
        authorPhoto: anon ? null : user.photoURL,
        isAnonymous: anon,
        likes: 0,
        likedBy: [],
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'poems', poemId), { commentCount: increment(1) });
      if (!parentId) { setText(''); }
      else { setReplyText(''); setReplyingTo(null); }
      toast.success('Comment posted! 💬');
    } catch (err) { toast.error('Kuch galat hua.'); }
    setSubmitting(false);
  }

  async function likeComment(commentId) {
    if (!user) { navigate('/login'); return; }
    if (likedComments.has(commentId)) return;
    setLikedComments(prev => new Set([...prev, commentId]));
    await updateDoc(doc(db, 'comments', commentId), { likes: increment(1) });
  }

  async function deleteComment(commentId) {
    if (!isAdmin) return;
    await deleteDoc(doc(db, 'comments', commentId));
    await updateDoc(doc(db, 'poems', poemId), { commentCount: increment(-1) });
    toast.success('Comment deleted.');
  }

  return (
    <div style={{ marginTop: '32px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '28px' }}>
      <h3 style={{
        fontFamily: "'Cinzel', serif", fontSize: '11px',
        letterSpacing: '3px', color: 'rgba(201,168,76,0.5)',
        marginBottom: '24px',
      }}>💬 COMMENTS ({comments.length})</h3>

      {/* Comment Input */}
      {user ? (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <img src={user.photoURL} alt="" style={{
              width: '36px', height: '36px', borderRadius: '50%',
              border: '1px solid rgba(201,168,76,0.2)', objectFit: 'cover', flexShrink: 0,
            }} />
            <div style={{ flex: 1 }}>
              <textarea
                className="input-dark"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Kuch likho..."
                rows={2}
                style={{ resize: 'none', fontSize: '15px', marginBottom: '10px' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                {/* Anonymous toggle */}
                <button onClick={() => setIsAnon(a => !a)} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: 'none', border: 'none', cursor: 'none',
                  color: isAnon ? '#C9A84C' : '#5A5050',
                  fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
                  transition: 'color 0.2s ease',
                }}>
                  <span>{isAnon ? '👻' : '👤'}</span>
                  {isAnon ? 'Anonymous' : 'As yourself'}
                </button>
                <button
                  className="btn-gold"
                  onClick={() => postComment(null, text, isAnon)}
                  disabled={submitting || !text.trim()}
                  style={{ padding: '8px 20px', fontSize: '11px', marginLeft: 'auto' }}
                >
                  {submitting ? '...' : 'POST →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button className="btn-ghost" onClick={() => navigate('/login')} style={{ marginBottom: '24px' }}>
          Sign in to comment
        </button>
      )}

      {/* Comments List */}
      {loading ? (
        <div style={{ color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '16px' }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '32px',
          color: '#5A5050', fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic', fontSize: '16px',
        }}>
          Pehla comment karo... 🌙
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {comments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              poemId={poemId}
              user={user}
              userProfile={userProfile}
              navigate={navigate}
              isAdmin={isAdmin}
              likedComments={likedComments}
              onLike={likeComment}
              onDelete={deleteComment}
              onReply={(id) => setReplyingTo(replyingTo === id ? null : id)}
              replyingTo={replyingTo}
              replyText={replyText}
              setReplyText={setReplyText}
              onPostReply={(parentId) => postComment(parentId, replyText, false)}
              submitting={submitting}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CommentItem({ comment, poemId, user, userProfile, navigate, isAdmin, likedComments, onLike, onDelete, onReply, replyingTo, replyText, setReplyText, onPostReply, submitting }) {
  const [replies, setReplies] = useState([]);
  const [showReplies, setShowReplies] = useState(false);

  useEffect(() => {
    if (!showReplies) return;
    const q = query(
      collection(db, 'comments'),
      where('parentId', '==', comment.id),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, snap => setReplies(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    return unsub;
  }, [showReplies, comment.id]);

  const timeAgo = comment.createdAt
    ? formatDistanceToNow(new Date(comment.createdAt.seconds * 1000), { addSuffix: true })
    : 'just now';

  return (
    <div>
      <div style={{ display: 'flex', gap: '12px' }}>
        {/* Avatar */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%',
          background: 'rgba(201,168,76,0.1)',
          border: '1px solid rgba(201,168,76,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '16px', flexShrink: 0, overflow: 'hidden',
        }}>
          {comment.isAnonymous || !comment.authorPhoto
            ? '👻'
            : <img src={comment.authorPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          }
        </div>

        <div style={{ flex: 1 }}>
          {/* Author + time */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <span style={{
              fontFamily: "'Cinzel', serif", fontSize: '11px',
              letterSpacing: '1px', color: '#C9A84C',
            }}>{comment.authorName}</span>
            <span style={{ color: '#3A3040', fontSize: '12px', fontFamily: 'sans-serif' }}>{timeAgo}</span>
          </div>

          {/* Text */}
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '16px', color: '#D0C4B0', lineHeight: 1.7,
            marginBottom: '10px',
          }}>{comment.text}</p>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={() => onLike(comment.id)} style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: 'none', border: 'none', cursor: 'none',
              color: likedComments.has(comment.id) ? '#E74C3C' : '#5A5050',
              fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
              transition: 'color 0.2s ease',
            }}>
              {likedComments.has(comment.id) ? '❤️' : '🤍'} {comment.likes || 0}
            </button>

            <button onClick={() => onReply(comment.id)} style={{
              background: 'none', border: 'none', cursor: 'none',
              color: replyingTo === comment.id ? '#C9A84C' : '#5A5050',
              fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
              transition: 'color 0.2s ease',
            }}>↩ Reply</button>

            {replies.length > 0 || showReplies ? (
              <button onClick={() => setShowReplies(s => !s)} style={{
                background: 'none', border: 'none', cursor: 'none',
                color: '#5A5050', fontFamily: "'Cormorant Garamond', serif", fontSize: '14px',
              }}>
                {showReplies ? '▲ Hide' : `▼ ${replies.length} replies`}
              </button>
            ) : null}

            {isAdmin && (
              <button onClick={() => onDelete(comment.id)} style={{
                background: 'none', border: 'none', cursor: 'none',
                color: '#5A5050', fontSize: '13px', marginLeft: 'auto',
              }}>🗑️</button>
            )}
          </div>

          {/* Reply Input */}
          {replyingTo === comment.id && user && (
            <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
              <textarea
                className="input-dark"
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.authorName}...`}
                rows={2}
                style={{ resize: 'none', fontSize: '14px', flex: 1 }}
              />
              <button
                className="btn-gold"
                onClick={() => onPostReply(comment.id)}
                disabled={submitting || !replyText.trim()}
                style={{ padding: '8px 16px', fontSize: '11px', alignSelf: 'flex-end' }}
              >→</button>
            </div>
          )}

          {/* Replies */}
          {showReplies && replies.length > 0 && (
            <div style={{ marginTop: '16px', paddingLeft: '16px', borderLeft: '1px solid rgba(201,168,76,0.1)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {replies.map(reply => (
                <div key={reply.id} style={{ display: 'flex', gap: '10px' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: 'rgba(201,168,76,0.08)',
                    border: '1px solid rgba(201,168,76,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px', flexShrink: 0, overflow: 'hidden',
                  }}>
                    {reply.isAnonymous || !reply.authorPhoto
                      ? '👻'
                      : <img src={reply.authorPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    }
                  </div>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '3px' }}>
                      <span style={{ fontFamily: "'Cinzel', serif", fontSize: '10px', color: '#C9A84C', letterSpacing: '1px' }}>{reply.authorName}</span>
                      <span style={{ color: '#3A3040', fontSize: '11px', fontFamily: 'sans-serif' }}>
                        {reply.createdAt ? formatDistanceToNow(new Date(reply.createdAt.seconds * 1000), { addSuffix: true }) : ''}
                      </span>
                    </div>
                    <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '15px', color: '#C0B4A0', lineHeight: 1.6 }}>
                      {reply.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
