import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { db } from '../firebase/config';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import CommentsSection from '../components/CommentsSection';
import ShareAsImage from '../components/ShareAsImage';
import { formatDistanceToNow } from 'date-fns';

const MOOD_COLORS = {
  dark:   { bg:'rgba(20,20,35,0.9)',  accent:'#C9A84C' },
  sunset: { bg:'rgba(35,18,12,0.9)', accent:'#E8890C' },
  ocean:  { bg:'rgba(10,22,35,0.9)', accent:'#0891B2' },
  forest: { bg:'rgba(12,25,15,0.9)', accent:'#16A34A' },
  winter: { bg:'rgba(15,20,30,0.9)', accent:'#93C5FD' },
  fire:   { bg:'rgba(30,12,8,0.9)',  accent:'#DC2626' },
};

const FONT_STYLES = {
  typewriter:  "'Special Elite', cursive",
  calligraphy: "'Playfair Display', serif",
  handwritten: "'Cormorant Garamond', serif",
  editorial:   "'Cinzel', serif",
};

export default function PoemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAdmin } = useAuth();
  const [poem, setPoem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showShare, setShowShare] = useState(searchParams.get('share') === '1');
  const [focusMode, setFocusMode] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [qrVisible, setQrVisible] = useState(false);

  useEffect(() => {
    async function fetchPoem() {
      const snap = await getDoc(doc(db, 'poems', id));
      if (snap.exists()) {
        setPoem({ id: snap.id, ...snap.data() });
        await updateDoc(doc(db, 'poems', id), { views: increment(1) });
      }
      setLoading(false);
    }
    fetchPoem();
  }, [id]);

  function handleReadAloud() {
    if ('speechSynthesis' in window) {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      const utt = new SpeechSynthesisUtterance(`${poem.title}. ${poem.content}`);
      utt.lang = poem.language === 'English' ? 'en-IN' : 'hi-IN';
      utt.rate = 0.85;
      utt.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(utt);
      setSpeaking(true);
    }
  }

  function handleQR() {
    setQrVisible(v => !v);
  }

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.href)}&bgcolor=0A0A14&color=C9A84C`;

  if (loading) return (
    <div style={{ padding:'80px 32px', textAlign:'center', color:'#5A5050', fontFamily:"'Cormorant Garamond',serif", fontSize:'18px', fontStyle:'italic' }}>
      Loading...
    </div>
  );

  if (!poem) return (
    <div style={{ padding:'80px 32px', textAlign:'center' }}>
      <div style={{ fontSize:'48px', marginBottom:'16px' }}>🌾</div>
      <p style={{ fontFamily:"'Playfair Display',serif", fontSize:'24px', color:'#5A5050' }}>Poem not found</p>
      <button className="btn-ghost" onClick={() => navigate('/')} style={{ marginTop:'16px' }}>← Back</button>
    </div>
  );

  const mood      = MOOD_COLORS[poem.mood] || MOOD_COLORS.dark;
  const fontStyle = FONT_STYLES[poem.fontStyle] || FONT_STYLES.typewriter;
  const timeAgo   = poem.createdAt
    ? formatDistanceToNow(new Date(poem.createdAt.seconds * 1000), { addSuffix: true })
    : '';

  /* ── FOCUS MODE ── */
  if (focusMode) return (
    <div style={{
      position:'fixed', inset:0, background:'#0A0A14', zIndex:9000,
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', padding:'40px 24px', overflowY:'auto',
    }}>
      <button onClick={() => setFocusMode(false)} style={{
        position:'fixed', top:'20px', right:'24px',
        background:'none', border:'none', color:'#5A5050',
        fontSize:'22px', cursor:'none', transition:'color 0.2s',
      }}
        onMouseEnter={e => e.target.style.color='#C9A84C'}
        onMouseLeave={e => e.target.style.color='#5A5050'}
      >✕ Exit Focus</button>

      <div style={{ maxWidth:'600px', width:'100%', textAlign:'center' }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(28px,5vw,48px)', color:'#F0E6D3', marginBottom:'12px' }}>
          {poem.title}
        </h1>
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:'italic', fontSize:'16px', color:mood.accent, marginBottom:'40px', opacity:0.7 }}>
          {poem.isAnonymous ? 'Anonymous Soul' : poem.authorName}
        </p>
        <div className="poem-text" style={{
          fontFamily: fontStyle, fontSize:'clamp(18px,2.5vw,24px)',
          color:'#D0C4B0', lineHeight:2.2, whiteSpace:'pre-line',
          WebkitUserSelect:'none', userSelect:'none',
        }}>{poem.content}</div>
      </div>
    </div>
  );

  return (
    <div style={{ padding:'40px 32px', maxWidth:'720px' }}>
      {showShare && <ShareAsImage poem={poem} onClose={() => setShowShare(false)} />}

      {/* Back */}
      <button onClick={() => navigate(-1)} style={{
        background:'none', border:'none', color:'#5A5050',
        fontFamily:"'Cormorant Garamond',serif", fontSize:'16px',
        cursor:'none', marginBottom:'32px', display:'flex',
        alignItems:'center', gap:'8px', transition:'color 0.2s',
      }}
        onMouseEnter={e => e.currentTarget.style.color='#A09080'}
        onMouseLeave={e => e.currentTarget.style.color='#5A5050'}
      >← Back</button>

      {/* Poem Card */}
      <div style={{
        background: mood.bg, backdropFilter:'blur(20px)',
        border:`1px solid ${mood.accent}25`, borderRadius:'20px',
        padding:'44px 40px', marginBottom:'32px',
        boxShadow:`0 0 40px ${mood.accent}10`,
      }}>
        {/* Meta */}
        <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px', flexWrap:'wrap' }}>
          <span style={{ fontFamily:"'Cinzel',serif", fontSize:'9px', letterSpacing:'2px', color:mood.accent, opacity:0.6 }}>
            {poem.language} {poem.tags?.length > 0 && '· ' + poem.tags.join(' · ')}
          </span>
          {poem.writtenAt && (
            <span style={{ fontFamily:"'Cinzel',serif", fontSize:'9px', color:'#5A5050', letterSpacing:'1px' }}>· 🌙 {poem.writtenAt}</span>
          )}
        </div>

        {/* Title */}
        <h1 style={{
          fontFamily:"'Playfair Display',serif", fontWeight:900,
          fontSize:'clamp(28px,5vw,42px)', color:'#F0E6D3',
          lineHeight:1.15, marginBottom:'16px',
        }}>{poem.title}</h1>

        {/* Author */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'28px' }}>
          {poem.authorPhoto && !poem.isAnonymous && (
            <img src={poem.authorPhoto} alt="" style={{ width:'28px', height:'28px', borderRadius:'50%', objectFit:'cover' }} />
          )}
          <span style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:'italic', fontSize:'16px', color:mood.accent, opacity:0.8 }}>
            {poem.isAnonymous ? 'Anonymous Soul' : poem.authorName}
          </span>
          <span style={{ color:'#3A3040' }}>·</span>
          <span style={{ color:'#3A3040', fontSize:'14px', fontFamily:'sans-serif' }}>{timeAgo}</span>
        </div>

        <div style={{ width:'60px', height:'1px', background:`linear-gradient(90deg,${mood.accent},transparent)`, marginBottom:'32px' }} />

        {/* Full Poem */}
        <div className="poem-text" style={{
          fontFamily: fontStyle, fontSize:'18px',
          color:'#D0C4B0', lineHeight:2.1, whiteSpace:'pre-line',
          marginBottom:'32px',
          WebkitUserSelect:'none', userSelect:'none',
          MozUserSelect:'none', msUserSelect:'none',
        }}>{poem.content}</div>

        {/* Actions */}
        <div style={{
          display:'flex', alignItems:'center', gap:'12px', flexWrap:'wrap',
          paddingTop:'20px', borderTop:'1px solid rgba(255,255,255,0.04)',
        }}>
          <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'14px', color:'#5A5050' }}>
            ❤️ {poem.likes||0} · 👁️ {poem.views||0} · 💬 {poem.commentCount||0}
          </span>

          <div style={{ marginLeft:'auto', display:'flex', gap:'10px', flexWrap:'wrap' }}>
            {/* Focus Mode */}
            <button onClick={() => setFocusMode(true)} title="Focus Mode" className="btn-ghost" style={{ padding:'8px 14px', fontSize:'12px' }}>
              🔍 Focus
            </button>
            {/* Read Aloud */}
            <button onClick={handleReadAloud} title="Read Aloud" className="btn-ghost" style={{ padding:'8px 14px', fontSize:'12px', borderColor: speaking ? mood.accent : undefined, color: speaking ? mood.accent : undefined }}>
              {speaking ? '⏹ Stop' : '🔊 Listen'}
            </button>
            {/* QR Code */}
            <button onClick={handleQR} title="QR Code" className="btn-ghost" style={{ padding:'8px 14px', fontSize:'12px' }}>
              🔲 QR
            </button>
            {/* Share */}
            <button onClick={() => setShowShare(true)} className="btn-gold" style={{ padding:'8px 18px', fontSize:'12px' }}>
              📸 Share
            </button>
          </div>
        </div>

        {/* QR Code Panel */}
        {qrVisible && (
          <div style={{
            marginTop:'20px', padding:'20px', borderRadius:'12px',
            background:'rgba(255,255,255,0.03)', border:'1px solid rgba(201,168,76,0.1)',
            display:'flex', flexDirection:'column', alignItems:'center', gap:'12px',
          }}>
            <img src={qrUrl} alt="QR Code" style={{ width:'150px', height:'150px', borderRadius:'8px' }} />
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'14px', color:'#5A5050', fontStyle:'italic', textAlign:'center' }}>
              Scan karo aur poem share karo 🔲
            </p>
          </div>
        )}
      </div>

      {/* Comments */}
      <CommentsSection poemId={id} isAdmin={isAdmin} />
    </div>
  );
}
