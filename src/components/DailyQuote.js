import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';

const DEFAULT_QUOTES = [
  { text:"Dard ko words mein dhalna — yahi poetry hai.", author:"Nikhil" },
  { text:"Jo toot ke bhi khada hai, wahi sachcha insaan hai.", author:"Stoic Wisdom" },
  { text:"Khamoshi bhi ek awaaz hai — sun'ne wala chahiye.", author:"Nikhil" },
  { text:"Har raat ke baad subah hoti hai — par kuch raatein yaad rehti hain.", author:"Unknown" },
  { text:"Tum apne dard ke malik ho — use kavita banao.", author:"Nikhil" },
  { text:"Jo mehsoos kar ke likh diya, woh immortal ho gaya.", author:"Nikhil" },
  { text:"Ek sach jo dil ko lage, hazar jhooth se behtar hai.", author:"Stoic Wisdom" },
];

export default function DailyQuote() {
  const [quote, setQuote] = useState(null);

  useEffect(() => {
    async function fetchQuote() {
      try {
        const snap = await getDoc(doc(db, 'settings', 'dailyQuote'));
        if (snap.exists() && snap.data().text) {
          setQuote(snap.data());
        } else {
          const dayIndex = new Date().getDay();
          setQuote(DEFAULT_QUOTES[dayIndex % DEFAULT_QUOTES.length]);
        }
      } catch {
        const dayIndex = new Date().getDay();
        setQuote(DEFAULT_QUOTES[dayIndex % DEFAULT_QUOTES.length]);
      }
    }
    fetchQuote();
  }, []);

  if (!quote) return null;

  return (
    <div style={{
      background:'rgba(201,168,76,0.04)',
      border:'1px solid rgba(201,168,76,0.1)',
      borderLeft:'3px solid rgba(201,168,76,0.5)',
      borderRadius:'12px', padding:'20px 24px',
      marginBottom:'28px', position:'relative',
    }}>
      <div style={{ fontFamily:"'Cinzel',serif", fontSize:'9px', letterSpacing:'3px', color:'rgba(201,168,76,0.5)', marginBottom:'10px' }}>
        ✦ TODAY'S TRUTH
      </div>
      <p style={{ fontFamily:"'Playfair Display',serif", fontStyle:'italic', fontSize:'18px', color:'#D0C4B0', lineHeight:1.7, marginBottom:'8px' }}>
        "{quote.text}"
      </p>
      <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'13px', color:'rgba(201,168,76,0.5)', textAlign:'right' }}>
        — {quote.author}
      </p>
    </div>
  );
}
