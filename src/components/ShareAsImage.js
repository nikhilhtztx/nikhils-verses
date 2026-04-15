import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';

const MOOD_GRADIENTS = {
  dark:    'linear-gradient(135deg, #0A0A14 0%, #0F0F20 50%, #0A0A14 100%)',
  sunset:  'linear-gradient(135deg, #1A0A05 0%, #2D1510 50%, #1A0A05 100%)',
  ocean:   'linear-gradient(135deg, #040F1A 0%, #071825 50%, #040F1A 100%)',
  forest:  'linear-gradient(135deg, #040F06 0%, #071510 50%, #040F06 100%)',
  winter:  'linear-gradient(135deg, #070B14 0%, #0C1220 50%, #070B14 100%)',
  fire:    'linear-gradient(135deg, #140404 0%, #1F0808 50%, #140404 100%)',
};

const MOOD_ACCENTS = {
  dark: '#C9A84C', sunset: '#E8890C', ocean: '#0891B2',
  forest: '#16A34A', winter: '#93C5FD', fire: '#DC2626',
};

export default function ShareAsImage({ poem, onClose }) {
  const canvasRef = useRef(null);
  const [generating, setGenerating] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [mistOpacity, setMistOpacity] = useState(1);

  const mood = poem.mood || 'dark';
  const accent = MOOD_ACCENTS[mood];

  async function generateImage() {
    setGenerating(true);
    try {
      // Dynamic import html2canvas
      const html2canvas = (await import('html2canvas')).default;
      const element = document.getElementById('share-card');
      const canvas = await html2canvas(element, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        logging: false,
      });

      // Mist reveal animation
      setRevealed(false);
      setMistOpacity(1);

      // Animate mist away
      let opacity = 1;
      const interval = setInterval(() => {
        opacity -= 0.05;
        setMistOpacity(Math.max(0, opacity));
        if (opacity <= 0) {
          clearInterval(interval);
          setRevealed(true);
        }
      }, 40);

      // Download
      setTimeout(() => {
        const link = document.createElement('a');
        link.download = `${poem.title.replace(/\s+/g, '-')}-nikhils-verses.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        toast.success('Image saved! Share karo 📸');
      }, 1200);

    } catch (err) {
      toast.error('Image generate nahi ho saki.');
      console.error(err);
    }
    setGenerating(false);
  }

  async function shareWhatsApp() {
    const text = `*${poem.title}*\n\n${poem.content}\n\n— ${poem.isAnonymous ? 'Anonymous' : poem.authorName}\n\n📖 Nikhil's Verses`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }

  async function shareTwitter() {
    const text = `"${poem.title}" — ${poem.isAnonymous ? 'Anonymous' : poem.authorName}\n\n${poem.content.slice(0, 200)}...\n\n📖 Nikhil's Verses`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }

  const previewLines = poem.content?.split('\n').slice(0, 8).join('\n') || '';

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.9)',
      backdropFilter: 'blur(15px)',
      zIndex: 2000,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '24px', gap: '24px',
      overflowY: 'auto',
    }}>
      {/* Close */}
      <button onClick={onClose} style={{
        position: 'fixed', top: '20px', right: '24px',
        background: 'none', border: 'none', color: '#5A5050',
        fontSize: '24px', cursor: 'none', transition: 'color 0.2s ease',
      }}
        onMouseEnter={e => e.target.style.color = '#C9A84C'}
        onMouseLeave={e => e.target.style.color = '#5A5050'}
      >✕</button>

      <div style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', letterSpacing: '4px', color: 'rgba(201,168,76,0.5)' }}>
        SHARE AS IMAGE 📸
      </div>

      {/* Card Preview */}
      <div style={{ position: 'relative' }}>
        {/* Mist overlay for reveal effect */}
        {!revealed && mistOpacity > 0 && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 10,
            background: `radial-gradient(ellipse at center, rgba(255,255,255,${mistOpacity * 0.15}) 0%, rgba(201,168,76,${mistOpacity * 0.1}) 40%, transparent 70%)`,
            borderRadius: '20px',
            pointerEvents: 'none',
            transition: 'opacity 0.1s ease',
            backdropFilter: `blur(${mistOpacity * 8}px)`,
          }} />
        )}

        {/* The actual shareable card */}
        <div id="share-card" style={{
          width: '400px',
          background: MOOD_GRADIENTS[mood],
          borderRadius: '20px',
          padding: '48px 40px',
          border: `1px solid ${accent}30`,
          boxShadow: `0 0 60px ${accent}20, 0 40px 80px rgba(0,0,0,0.6)`,
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Background accent glow */}
          <div style={{
            position: 'absolute', top: '-30%', right: '-20%',
            width: '300px', height: '300px', borderRadius: '50%',
            background: `radial-gradient(circle, ${accent}08 0%, transparent 70%)`,
            pointerEvents: 'none',
          }} />

          {/* Top brand */}
          <div style={{
            fontFamily: "'Cinzel', serif", fontSize: '10px',
            letterSpacing: '4px', color: `${accent}60`,
            marginBottom: '28px', textAlign: 'center',
          }}>NIKHIL'S VERSES</div>

          {/* Divider */}
          <div style={{
            width: '40px', height: '1px', margin: '0 auto 28px',
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          }} />

          {/* Title */}
          <h2 style={{
            fontFamily: "'Playfair Display', serif", fontWeight: 700,
            fontSize: '26px', color: '#F0E6D3',
            lineHeight: 1.2, marginBottom: '24px', textAlign: 'center',
          }}>{poem.title}</h2>

          {/* Poem */}
          <p style={{
            fontFamily: "'Special Elite', cursive",
            fontSize: '15px', color: '#C0B4A0',
            lineHeight: 2, whiteSpace: 'pre-line',
            marginBottom: '28px',
            WebkitUserSelect: 'none', userSelect: 'none',
          }}>{previewLines}{poem.content?.split('\n').length > 8 ? '\n...' : ''}</p>

          {/* Author */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
            marginBottom: '24px',
          }}>
            <div style={{ height: '1px', flex: 1, background: `linear-gradient(90deg, transparent, ${accent}30)` }} />
            <span style={{
              fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic',
              fontSize: '14px', color: accent, opacity: 0.8,
            }}>
              {poem.isAnonymous ? 'Anonymous Soul' : poem.authorName}
            </span>
            <div style={{ height: '1px', flex: 1, background: `linear-gradient(90deg, ${accent}30, transparent)` }} />
          </div>

          {/* Tags */}
          {poem.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '24px' }}>
              {poem.tags.map(tag => (
                <span key={tag} style={{
                  padding: '3px 10px', borderRadius: '50px',
                  background: `${accent}15`, border: `1px solid ${accent}25`,
                  color: accent, opacity: 0.7,
                  fontFamily: "'Cinzel', serif", fontSize: '8px', letterSpacing: '1px',
                }}>{tag}</span>
              ))}
            </div>
          )}

          {/* Instagram handle */}
          <div style={{
            textAlign: 'center',
            fontFamily: "'Cinzel', serif", fontSize: '9px',
            letterSpacing: '2px', color: `${accent}40`,
          }}>@nihaals.ink</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn-gold" onClick={generateImage} disabled={generating} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {generating ? '⌛ Generating...' : '📸 Download Image'}
        </button>
        <button className="btn-ghost" onClick={shareWhatsApp} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          💬 WhatsApp
        </button>
        <button className="btn-ghost" onClick={shareTwitter} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          𝕏 Twitter
        </button>
      </div>
    </div>
  );
}
