import React, { useEffect, useState } from 'react';

const LINES = [
  "Khamoshi bhi ek awaaz hai...",
  "Alfaaz woh jo dil ne likhe...",
  "Har dard ek kavita hai...",
  "Jo kaha nahi, woh yahan hai...",
];

export default function LoadingScreen({ onDone }) {
  const [line] = useState(LINES[Math.floor(Math.random() * LINES.length)]);
  const [typed, setTyped] = useState('');
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let i = 0;
    const typeTimer = setInterval(() => {
      if (i < line.length) {
        setTyped(line.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typeTimer);
        setTimeout(() => {
          setFading(true);
          setTimeout(onDone, 900);
        }, 1000);
      }
    }, 55);
    return () => clearInterval(typeTimer);
  }, [line, onDone]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100000,
      background: '#0A0A14',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      opacity: fading ? 0 : 1,
      transition: 'opacity 0.9s ease',
    }}>
      {/* Mist layers */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            bottom: `${-20 + i * 8}%`,
            left: '-20%', right: '-20%',
            height: '40%',
            background: `radial-gradient(ellipse at center, rgba(201,168,76,${0.02 + i * 0.01}) 0%, transparent 70%)`,
            borderRadius: '50%',
            animation: `mistRise ${4 + i}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
          }} />
        ))}
        {[...Array(3)].map((_, i) => (
          <div key={`fog-${i}`} style={{
            position: 'absolute',
            bottom: `${i * 15}%`,
            left: '-10%', right: '-10%',
            height: '25%',
            background: `linear-gradient(to top, rgba(255,255,255,${0.015 - i * 0.003}) 0%, transparent 100%)`,
            borderRadius: '50%',
            animation: `fogDrift ${6 + i * 2}s ease-in-out infinite`,
            animationDelay: `${i * 1.2}s`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes mistRise {
          0%, 100% { transform: translateY(0) scaleX(1); opacity: 0.6; }
          50% { transform: translateY(-30px) scaleX(1.05); opacity: 1; }
        }
        @keyframes fogDrift {
          0%, 100% { transform: translateX(0) translateY(0); }
          33% { transform: translateX(20px) translateY(-15px); }
          66% { transform: translateX(-15px) translateY(-8px); }
        }
        @keyframes cursorBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>

      {/* Logo */}
      <div style={{
        fontFamily: "'Cinzel', serif",
        fontSize: '13px',
        letterSpacing: '6px',
        color: 'rgba(201,168,76,0.4)',
        marginBottom: '48px',
        textTransform: 'uppercase',
      }}>
        Nikhil's Verses
      </div>

      {/* Typed line */}
      <div style={{
        fontFamily: "'Special Elite', cursive",
        fontSize: 'clamp(18px, 3vw, 26px)',
        color: '#F0E6D3',
        textAlign: 'center',
        maxWidth: '600px',
        padding: '0 24px',
        lineHeight: 1.6,
        minHeight: '40px',
      }}>
        {typed}
        <span style={{
          display: 'inline-block',
          width: '2px', height: '1.2em',
          background: '#C9A84C',
          marginLeft: '3px',
          verticalAlign: 'middle',
          animation: 'cursorBlink 0.8s ease infinite',
        }} />
      </div>

      {/* Bottom gold line */}
      <div style={{
        position: 'absolute', bottom: '40px',
        width: '60px', height: '1px',
        background: 'linear-gradient(90deg, transparent, #C9A84C, transparent)',
      }} />
    </div>
  );
}
