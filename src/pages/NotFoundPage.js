import React from 'react';
import { useNavigate } from 'react-router-dom';
import MistBackground from '../components/MistBackground';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', textAlign: 'center', padding: '24px',
      position: 'relative',
    }}>
      <MistBackground />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: '500px' }} className="fade-up">
        <div style={{
          fontFamily: "'Cinzel', serif", fontSize: '80px', fontWeight: 900,
          color: 'rgba(201,168,76,0.15)', lineHeight: 1, marginBottom: '8px',
          letterSpacing: '-4px',
        }}>404</div>

        <div style={{
          width: '50px', height: '1px', margin: '0 auto 32px',
          background: 'linear-gradient(90deg, transparent, #C9A84C, transparent)',
        }} />

        <p style={{
          fontFamily: "'Special Elite', cursive",
          fontSize: '20px', color: '#D0C4B0',
          lineHeight: 2, marginBottom: '32px',
          whiteSpace: 'pre-line',
        }}>
          {`yeh raasta...
khatam ho gaya 🖤

"Kuch raaste isliye khatam hote hain
taaki hum nayi disha dhundh sakein..."`}
        </p>

        <button className="btn-gold" onClick={() => navigate('/')}>
          WAPAS CHALO →
        </button>
      </div>
    </div>
  );
}
