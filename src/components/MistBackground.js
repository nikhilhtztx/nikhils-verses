import React from 'react';

export default function MistBackground() {
  return (
    <div style={{
      position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden',
    }}>
      <style>{`
        @keyframes mistFloat1 {
          0%, 100% { transform: translateX(0) translateY(0) scaleX(1); opacity: 0.4; }
          33% { transform: translateX(30px) translateY(-20px) scaleX(1.1); opacity: 0.7; }
          66% { transform: translateX(-20px) translateY(-10px) scaleX(0.95); opacity: 0.5; }
        }
        @keyframes mistFloat2 {
          0%, 100% { transform: translateX(0) translateY(0); opacity: 0.3; }
          50% { transform: translateX(-40px) translateY(-25px); opacity: 0.6; }
        }
        @keyframes mistFloat3 {
          0%, 100% { transform: translateX(0) scaleY(1); opacity: 0.2; }
          50% { transform: translateX(25px) scaleY(1.15); opacity: 0.45; }
        }
        @keyframes goldParticle {
          0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10% { opacity: 0.6; }
          90% { opacity: 0.2; }
          100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
        }
      `}</style>

      {/* Dark gradient base */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 20% 80%, rgba(201,168,76,0.04) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(201,168,76,0.03) 0%, transparent 50%)',
      }} />

      {/* Mist layers */}
      {[
        { bottom: '-5%', height: '35%', opacity: 0.5, dur: '8s', delay: '0s', anim: 'mistFloat1' },
        { bottom: '10%', height: '25%', opacity: 0.3, dur: '12s', delay: '2s', anim: 'mistFloat2' },
        { bottom: '25%', height: '20%', opacity: 0.2, dur: '10s', delay: '1s', anim: 'mistFloat3' },
        { bottom: '-10%', height: '40%', opacity: 0.4, dur: '15s', delay: '3s', anim: 'mistFloat2' },
        { bottom: '5%', height: '30%', opacity: 0.25, dur: '9s', delay: '4s', anim: 'mistFloat1' },
      ].map((m, i) => (
        <div key={i} style={{
          position: 'absolute',
          bottom: m.bottom, left: '-15%', right: '-15%',
          height: m.height,
          background: `radial-gradient(ellipse at center, rgba(240,230,211,${m.opacity * 0.12}) 0%, rgba(201,168,76,${m.opacity * 0.05}) 40%, transparent 70%)`,
          borderRadius: '50%',
          animation: `${m.anim} ${m.dur} ease-in-out infinite`,
          animationDelay: m.delay,
          filter: 'blur(30px)',
        }} />
      ))}

      {/* Floating gold particles */}
      {[...Array(8)].map((_, i) => (
        <div key={`p-${i}`} style={{
          position: 'absolute',
          bottom: '-10px',
          left: `${10 + i * 11}%`,
          width: `${1 + (i % 3)}px`,
          height: `${1 + (i % 3)}px`,
          background: '#C9A84C',
          borderRadius: '50%',
          animation: `goldParticle ${8 + i * 2}s linear infinite`,
          animationDelay: `${i * 1.3}s`,
          opacity: 0,
        }} />
      ))}
    </div>
  );
}
