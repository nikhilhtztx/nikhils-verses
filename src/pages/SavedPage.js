import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import PoemCard from '../components/PoemCard';

export default function SavedPage() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [savedPoems, setSavedPoems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !userProfile?.savedPoems?.length) { setLoading(false); return; }
    async function fetchSaved() {
      try {
        const promises = userProfile.savedPoems.map(id => getDoc(doc(db, 'poems', id)));
        const snaps = await Promise.all(promises);
        setSavedPoems(snaps.filter(s => s.exists()).map(s => ({ id: s.id, ...s.data() })));
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    fetchSaved();
  }, [user, userProfile]);

  if (!user) return (
    <div style={{ padding:'80px 32px', textAlign:'center' }}>
      <div style={{ fontSize:'48px', marginBottom:'16px' }}>🔖</div>
      <p style={{ fontFamily:"'Playfair Display',serif", fontSize:'24px', color:'#F0E6D3', marginBottom:'16px' }}>Sign in to see saved poems</p>
      <button className="btn-gold" onClick={() => navigate('/login')}>SIGN IN</button>
    </div>
  );

  return (
    <div style={{ padding:'40px 32px', maxWidth:'900px' }}>
      <div style={{ marginBottom:'36px' }}>
        <div style={{ fontFamily:"'Cinzel',serif", fontSize:'11px', letterSpacing:'4px', color:'rgba(201,168,76,0.5)', marginBottom:'8px' }}>MY COLLECTION</div>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'42px', color:'#F0E6D3' }}>Saved Poems 🔖</h1>
        <div style={{ width:'50px', height:'1px', background:'linear-gradient(90deg,#C9A84C,transparent)', marginTop:'12px' }} />
      </div>

      {loading ? (
        <div style={{ color:'#5A5050', fontFamily:"'Cormorant Garamond',serif", fontStyle:'italic', fontSize:'18px' }}>Loading...</div>
      ) : savedPoems.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px' }}>
          <div style={{ fontSize:'48px', marginBottom:'16px' }}>🔖</div>
          <p style={{ fontFamily:"'Cormorant Garamond',serif", color:'#5A5050', fontSize:'18px', fontStyle:'italic', marginBottom:'16px' }}>
            Koi saved poem nahi hai abhi...
          </p>
          <button className="btn-gold" onClick={() => navigate('/')}>EXPLORE POEMS →</button>
        </div>
      ) : (
        <div style={{ columns:'320px', columnGap:'20px' }}>
          {savedPoems.map((poem, i) => (
            <div key={poem.id} style={{ breakInside:'avoid', marginBottom:'20px' }} className="fade-up">
              <PoemCard poem={poem} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
