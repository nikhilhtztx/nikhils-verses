import React, { useState } from 'react';
import { db } from '../firebase/config';
import { doc, updateDoc, increment, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const MOOD_COLORS = {
  dark:   { bg:'rgba(20,20,35,0.8)',  accent:'#C9A84C', border:'rgba(201,168,76,0.15)' },
  sunset: { bg:'rgba(35,18,12,0.8)', accent:'#E8890C', border:'rgba(232,137,12,0.15)' },
  ocean:  { bg:'rgba(10,22,35,0.8)', accent:'#0891B2', border:'rgba(8,145,178,0.15)'  },
  forest: { bg:'rgba(12,25,15,0.8)', accent:'#16A34A', border:'rgba(22,163,74,0.15)'  },
  winter: { bg:'rgba(15,20,30,0.8)', accent:'#93C5FD', border:'rgba(147,197,253,0.15)'},
  fire:   { bg:'rgba(30,12,8,0.8)',  accent:'#DC2626', border:'rgba(220,38,38,0.15)'  },
};

const FONT_STYLES = {
  typewriter:  "'Special Elite', cursive",
  calligraphy: "'Playfair Display', serif",
  handwritten: "'Cormorant Garamond', serif",
  editorial:   "'Cinzel', serif",
};

function calcReadTime(text) {
  const words = text?.split(' ').length || 0;
  const secs = Math.ceil(words / 3);
  return secs < 60 ? `${secs} sec read` : `${Math.ceil(secs / 60)} min read`;
}

export default function PoemCard({ poem, featured = false }) {
  const { user, userProfile, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked]       = useState(poem.likedBy?.includes(user?.uid));
  const [likeCount, setLikeCount] = useState(poem.likes || 0);
  const [saved, setSaved]       = useState(userProfile?.savedPoems?.includes(poem.id));
  const [hovering, setHovering] = useState(false);
  const [hitDiff, setHitDiff]   = useState(false);

  const mood      = MOOD_COLORS[poem.mood] || MOOD_COLORS.dark;
  const fontStyle = FONT_STYLES[poem.fontStyle] || FONT_STYLES.typewriter;
  const preview   = poem.content?.split('\n').slice(0, 5).join('\n');
  const isLong    = poem.content?.split('\n').length > 5;

  const timeAgo = poem.createdAt
    ? formatDistanceToNow(
        new Date(poem.createdAt.seconds ? poem.createdAt.seconds * 1000 : poem.createdAt),
        { addSuffix: true }
      )
    : '';

  async function handleLike(e) {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    if (liked) return;
    setLiked(true);
    setLikeCount(c => c + 1);
    await updateDoc(doc(db, 'poems', poem.id), {
      likes: increment(1),
      likedBy: arrayUnion(user.uid),
    });
  }

  async function handleSave(e) {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    const newSaved = !saved;
    setSaved(newSaved);
    await updateUserProfile(user.uid, {
      savedPoems: newSaved ? arrayUnion(poem.id) : arrayRemove(poem.id),
    });
  }

  async function handleHitDiff(e) {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    setHitDiff(true);
    await updateDoc(doc(db, 'poems', poem.id), { hitDiff: increment(1) });
    setTimeout(() => setHitDiff(false), 2000);
  }

  function handleReadAloud(e) {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(`${poem.title}. ${poem.content}`);
      utt.lang = poem.language === 'English' ? 'en-IN' : 'hi-IN';
      utt.rate = 0.85;
      window.speechSynthesis.speak(utt);
    }
  }

  function openDetail(e) {
    // Don't navigate if clicking action buttons
    if (e.target.closest('button')) return;
    navigate(`/poem/${poem.id}`);
  }

  return (
    <div
      onClick={openDetail}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      style={{
        background: mood.bg,
        backdropFilter: 'blur(20px)',
        border: `1px solid ${hovering ? mood.accent + '50' : mood.border}`,
        borderRadius: '16px',
        padding: '28px 24px 20px',
        transition: 'all 0.35s ease',
        transform: hovering ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: hovering
          ? `0 20px 60px rgba(0,0,0,0.4), 0 0 30px ${mood.accent}20`
          : '0 4px 20px rgba(0,0,0,0.2)',
        position: 'relative', overflow: 'hidden',
        cursor: 'none',
      }}
    >
      {/* Pinned / Featured badge */}
      {poem.pinned && (
        <div style={{
          position:'absolute', top:'12px', right:'12px',
          background:'rgba(201,168,76,0.12)',
          border:'1px solid rgba(201,168,76,0.3)',
          borderRadius:'50px', padding:'3px 10px',
          fontFamily:"'Cinzel',serif", fontSize:'9px',
          letterSpacing:'1px', color:'#C9A84C',
        }}>✦ FEATURED</div>
      )}

      {/* Read time + anon badge */}
      <div style={{ fontFamily:"'Cinzel',serif", fontSize:'9px', letterSpacing:'2px', color:mood.accent, opacity:0.6, marginBottom:'12px' }}>
        {calcReadTime(poem.content)}
        {poem.isAnonymous && <span style={{ marginLeft:'12px' }}>👻 GHOST</span>}
        {poem.language && <span style={{ marginLeft:'12px', opacity:0.5 }}>{poem.language}</span>}
      </div>

      {/* Title */}
      <h3 style={{
        fontFamily:"'Playfair Display',serif", fontWeight:700,
        fontSize: featured ? '26px' : '20px',
        color:'#F0E6D3', lineHeight:1.2, marginBottom:'6px',
        paddingRight: poem.pinned ? '80px' : '0',
      }}>{poem.title}</h3>

      {/* Author */}
      <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'18px' }}>
        {poem.authorPhoto && !poem.isAnonymous && (
          <img src={poem.authorPhoto} alt="" style={{ width:'20px', height:'20px', borderRadius:'50%', objectFit:'cover', border:'1px solid rgba(255,255,255,0.1)' }} />
        )}
        <span style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:'italic', fontSize:'14px', color:mood.accent, opacity:0.8 }}>
          {poem.isAnonymous ? 'Anonymous Soul' : poem.authorName}
        </span>
        <span style={{ color:'#3A3040', fontSize:'12px' }}>·</span>
        <span style={{ color:'#3A3040', fontSize:'12px', fontFamily:'sans-serif' }}>{timeAgo}</span>
        {poem.writtenAt && <span style={{ color:'#3A3040', fontSize:'12px' }}>· 🌙 {poem.writtenAt}</span>}
      </div>

      {/* Poem preview — no select */}
      <div className="poem-text" style={{
        fontFamily: fontStyle, fontSize:'16px', lineHeight:1.9,
        color:'#D0C4B0', whiteSpace:'pre-line', marginBottom:'16px',
        WebkitUserSelect:'none', userSelect:'none',
        MozUserSelect:'none', msUserSelect:'none',
      }}>
        {preview}
        {isLong && (
          <span style={{ display:'block', marginTop:'6px', color:mood.accent, fontFamily:"'Cormorant Garamond',serif", fontSize:'13px', fontStyle:'italic', opacity:0.7 }}>
            read more →
          </span>
        )}
      </div>

      {/* Tags */}
      {poem.tags?.length > 0 && (
        <div style={{ display:'flex', gap:'6px', flexWrap:'wrap', marginBottom:'14px' }}>
          {poem.tags.map(tag => (
            <span key={tag} style={{
              padding:'3px 10px', borderRadius:'50px',
              background:`${mood.accent}15`, border:`1px solid ${mood.accent}25`,
              color:mood.accent, opacity:0.8,
              fontFamily:"'Cinzel',serif", fontSize:'9px', letterSpacing:'1px',
            }}>{tag}</span>
          ))}
        </div>
      )}

      {/* Action Bar */}
      <div style={{
        display:'flex', alignItems:'center', gap:'12px',
        paddingTop:'14px', borderTop:'1px solid rgba(255,255,255,0.04)',
        flexWrap:'wrap',
      }}>
        {/* Like */}
        <button onClick={handleLike} title="Love this poem" style={{
          display:'flex', alignItems:'center', gap:'5px',
          background:'none', border:'none', cursor:'none',
          color: liked ? '#E74C3C' : '#5A5050',
          fontFamily:"'Cormorant Garamond',serif", fontSize:'15px',
          transition:'all 0.2s ease',
        }}>
          <span style={{ fontSize:'18px' }}>{liked ? '❤️' : '🤍'}</span>
          {likeCount}
        </button>

        {/* Comments */}
        <button onClick={e => { e.stopPropagation(); navigate(`/poem/${poem.id}`); }} title="Comments" style={{
          display:'flex', alignItems:'center', gap:'5px',
          background:'none', border:'none', cursor:'none',
          color:'#5A5050', fontFamily:"'Cormorant Garamond',serif", fontSize:'15px',
          transition:'color 0.2s ease',
        }}
          onMouseEnter={e => e.currentTarget.style.color='#A09080'}
          onMouseLeave={e => e.currentTarget.style.color='#5A5050'}
        >
          <span>💬</span> {poem.commentCount || 0}
        </button>

        {/* This Hit Different */}
        <button onClick={handleHitDiff} title="This hit different" style={{
          display:'flex', alignItems:'center', gap:'5px',
          background:'none', border:'none', cursor:'none',
          color: hitDiff ? mood.accent : '#5A5050',
          fontFamily:"'Cormorant Garamond',serif", fontSize:'14px',
          transition:'all 0.2s ease',
        }}>
          <span>{hitDiff ? '💔' : '💔'}</span>
          {hitDiff && <span style={{ fontSize:'11px' }}>felt</span>}
        </button>

        {/* Read Aloud */}
        <button onClick={handleReadAloud} title="Read aloud" style={{
          background:'none', border:'none', cursor:'none',
          color:'#5A5050', fontSize:'16px', transition:'color 0.2s ease',
        }}
          onMouseEnter={e => e.currentTarget.style.color=mood.accent}
          onMouseLeave={e => e.currentTarget.style.color='#5A5050'}
        >🔊</button>

        {/* Save */}
        <button onClick={handleSave} title={saved ? 'Unsave' : 'Save poem'} style={{
          background:'none', border:'none', cursor:'none',
          color: saved ? mood.accent : '#5A5050',
          fontSize:'16px', transition:'all 0.2s ease',
        }}>
          {saved ? '🔖' : '🔖'}
        </button>

        {/* Share */}
        <button onClick={e => { e.stopPropagation(); navigate(`/poem/${poem.id}?share=1`); }} title="Share as image" style={{
          marginLeft:'auto', background:'none', border:'none',
          cursor:'none', color:'#5A5050', fontSize:'16px',
          transition:'color 0.2s ease',
        }}
          onMouseEnter={e => e.currentTarget.style.color=mood.accent}
          onMouseLeave={e => e.currentTarget.style.color='#5A5050'}
        >📸</button>
      </div>
    </div>
  );
}
