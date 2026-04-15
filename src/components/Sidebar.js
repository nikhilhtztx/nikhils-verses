import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { icon:'📖', label:'Feed',        path:'/' },
  { icon:'✍️',  label:'Write',       path:'/write' },
  { icon:'🤝', label:'Collaborate', path:'/collaborate' },
  { icon:'🎲', label:'Surprise Me', path:'/surprise' },
  { icon:'🏆', label:'Leaderboard', path:'/leaderboard' },
  { icon:'🔖', label:'Saved',       path:'/saved' },
  { icon:'💌', label:'Messages',    path:'/chat' },
  { icon:'👤', label:'The Poet',    path:'/poet' },
];

export default function Sidebar() {
  const { user, userProfile, isAdmin } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [hovered, setHovered] = useState(null);

  const navBtn = (item) => {
    const active = location.pathname === item.path;
    const h      = hovered === item.path;
    return (
      <button key={item.path}
        onClick={() => navigate(item.path)}
        onMouseEnter={() => setHovered(item.path)}
        onMouseLeave={() => setHovered(null)}
        style={{
          display:'flex', alignItems:'center', gap:'13px',
          padding:'11px 14px', borderRadius:'10px',
          background: active ? 'rgba(201,168,76,0.1)' : h ? 'rgba(255,255,255,0.03)' : 'transparent',
          border:`1px solid ${active ? 'rgba(201,168,76,0.2)' : 'transparent'}`,
          color: active ? '#C9A84C' : '#A09080',
          fontFamily:"'Cormorant Garamond',serif", fontSize:'16px',
          cursor:'none', width:'100%', textAlign:'left',
          transition:'all 0.2s ease',
          transform: h && !active ? 'translateX(4px)' : 'translateX(0)',
        }}>
        <span style={{ fontSize:'17px', minWidth:'22px' }}>{item.icon}</span>
        <span>{item.label}</span>
        {active && <div style={{ marginLeft:'auto', width:'4px', height:'4px', borderRadius:'50%', background:'#C9A84C', boxShadow:'0 0 6px #C9A84C' }} />}
      </button>
    );
  };

  return (
    <>
      <aside style={{
        position:'fixed', left:0, top:0, bottom:0, width:'260px',
        background:'rgba(10,10,20,0.97)', backdropFilter:'blur(20px)',
        borderRight:'1px solid rgba(201,168,76,0.07)',
        display:'flex', flexDirection:'column', zIndex:100, padding:'28px 0',
      }} className="sidebar-desktop">

        {/* Logo */}
        <div style={{ padding:'0 24px 24px', borderBottom:'1px solid rgba(201,168,76,0.06)', cursor:'none' }} onClick={() => navigate('/')}>
          <div style={{ fontFamily:"'Cinzel',serif", fontSize:'10px', letterSpacing:'4px', color:'rgba(201,168,76,0.4)', marginBottom:'4px' }}>NIKHIL'S</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:'26px', fontWeight:900, color:'#F0E6D3', lineHeight:1 }}>Verses</div>
          <div style={{ width:'36px', height:'1px', marginTop:'10px', background:'linear-gradient(90deg,#C9A84C,transparent)' }} />
        </div>

        {/* Nav items */}
        <nav style={{ flex:1, padding:'16px 10px', display:'flex', flexDirection:'column', gap:'2px', overflowY:'auto' }}>
          {NAV.map(navBtn)}

          <div style={{ height:'1px', background:'rgba(255,255,255,0.04)', margin:'8px 4px' }} />

          {/* Admin links — only if isAdmin */}
          {isAdmin && (<>
            {[
              { icon:'⚙️', label:'Admin Panel', path:'/admin' },
              { icon:'📊', label:'Stats',       path:'/admin/stats' },
            ].map(navBtn)}
          </>)}
        </nav>

        {/* User profile / Sign in */}
        <div style={{ padding:'14px 10px', borderTop:'1px solid rgba(201,168,76,0.06)' }}>
          {user ? (
            <button onClick={() => navigate('/profile')} style={{
              width:'100%', display:'flex', alignItems:'center', gap:'12px',
              padding:'12px', borderRadius:'12px',
              background: location.pathname === '/profile' ? 'rgba(201,168,76,0.08)' : 'transparent',
              border:'1px solid transparent', cursor:'none', textAlign:'left',
              transition:'all 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background= location.pathname==='/profile'?'rgba(201,168,76,0.08)':'transparent'}
            >
              <img src={user.photoURL} alt="" style={{ width:'36px', height:'36px', borderRadius:'50%', border:'1px solid rgba(201,168,76,0.3)', objectFit:'cover', flexShrink:0 }} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'15px', color:'#F0E6D3', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                  {userProfile?.displayName || user.displayName}
                </div>
                <div style={{ fontSize:'12px', color:'#5A5050' }}>🔥 {userProfile?.streak || 0} day streak</div>
              </div>
            </button>
          ) : (
            <button onClick={() => navigate('/login')} style={{
              width:'100%', padding:'12px',
              background:'linear-gradient(135deg,#C9A84C,#E8C96A)',
              border:'none', borderRadius:'10px', color:'#0A0A14',
              fontFamily:"'Cinzel',serif", fontSize:'11px', letterSpacing:'2px',
              cursor:'none', fontWeight:700,
            }}>SIGN IN</button>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav style={{
        position:'fixed', bottom:0, left:0, right:0,
        background:'rgba(10,10,20,0.97)', backdropFilter:'blur(20px)',
        borderTop:'1px solid rgba(201,168,76,0.08)',
        display:'flex', justifyContent:'space-around',
        padding:'8px 0 14px', zIndex:100,
      }} className="mobile-nav">
        {[
          { icon:'📖', path:'/' },
          { icon:'✍️', path:'/write' },
          { icon:'🤝', path:'/collaborate' },
          { icon:'🏆', path:'/leaderboard' },
          { icon:'🔖', path:'/saved' },
          { icon:'👤', path: user ? '/profile' : '/login' },
        ].map(item => {
          const active = location.pathname === item.path;
          return (
            <button key={item.path} onClick={() => navigate(item.path)} style={{
              display:'flex', flexDirection:'column', alignItems:'center',
              background:'none', border:'none', cursor:'pointer',
              color: active ? '#C9A84C' : '#5A5050', fontSize:'22px', padding:'4px 8px',
              transition:'all 0.2s', transform: active ? 'translateY(-2px)' : 'translateY(0)',
            }}>{item.icon}</button>
          );
        })}
      </nav>

      <style>{`
        @media(min-width:769px){.mobile-nav{display:none!important;}}
        @media(max-width:768px){.sidebar-desktop{display:none!important;}}
      `}</style>
    </>
  );
}
