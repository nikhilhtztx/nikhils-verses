import React, { useEffect } from 'react';
import { db } from '../firebase/config';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

export const BADGES = [
  { id: 'first_post',    icon: '🖊️', label: 'First Verse',      desc: 'First poem published',         color: '#C9A84C' },
  { id: 'rising_star',  icon: '💫', label: 'Rising Star',       desc: '50 likes received',             color: '#E8C96A' },
  { id: 'on_fire',      icon: '🔥', label: 'On Fire',           desc: '3 poems trending at once',      color: '#E8890C' },
  { id: 'legend',       icon: '👑', label: 'Legend',            desc: '1000 total likes',              color: '#C9A84C' },
  { id: 'night_owl',    icon: '🌙', label: 'Night Owl',         desc: 'Posted after 2am',              color: '#93C5FD' },
  { id: 'diamond_poet', icon: '💎', label: 'Diamond Poet',      desc: '365 days active',               color: '#67E8F9' },
  { id: 'collaborator', icon: '🤝', label: 'Collaborator',      desc: '10 collaborative poems joined', color: '#86EFAC' },
  { id: 'ghost',        icon: '👻', label: 'Ghost Writer',      desc: '5 anonymous posts',             color: '#D8B4FE' },
  { id: 'bronze_reader',icon: '🥉', label: 'Bronze Reader',     desc: '3 day streak',                  color: '#CD7F32' },
  { id: 'silver_reader',icon: '🥈', label: 'Silver Reader',     desc: '7 day streak',                  color: '#C0C0C0' },
  { id: 'gold_reader',  icon: '🥇', label: 'Gold Reader',       desc: '30 day streak',                 color: '#C9A84C' },
  { id: 'legend_reader',icon: '💫', label: 'Legend Reader',     desc: '100 day streak',                color: '#E8C96A' },
];

export function BadgeDisplay({ badges = [], size = 'normal' }) {
  const earnedIds = new Set(badges);
  const sz = size === 'small' ? { icon: '18px', card: '36px' } : { icon: '28px', card: '52px' };

  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {BADGES.filter(b => earnedIds.has(b.id)).map(badge => (
        <div key={badge.id} title={`${badge.label} — ${badge.desc}`} style={{
          width: sz.card, height: sz.card, borderRadius: '50%',
          background: `${badge.color}15`,
          border: `1px solid ${badge.color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: sz.icon, cursor: 'default',
          boxShadow: `0 0 10px ${badge.color}20`,
        }}>
          {badge.icon}
        </div>
      ))}
    </div>
  );
}

export function StreakBadge({ streak = 0 }) {
  let icon = '🌱', color = '#5A5050', label = 'Start reading!';
  if (streak >= 100) { icon = '💫'; color = '#E8C96A'; label = 'Legend!'; }
  else if (streak >= 30) { icon = '🥇'; color = '#C9A84C'; label = 'Gold Reader'; }
  else if (streak >= 7)  { icon = '🥈'; color = '#C0C0C0'; label = 'Silver Reader'; }
  else if (streak >= 3)  { icon = '🥉'; color = '#CD7F32'; label = 'Bronze Reader'; }
  else if (streak >= 1)  { icon = '🔥'; color = '#E8890C'; label = `${streak} day streak`; }

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '8px',
      padding: '6px 14px', borderRadius: '50px',
      background: `${color}15`, border: `1px solid ${color}30`,
    }}>
      <span style={{ fontSize: '16px' }}>{icon}</span>
      <span style={{ fontFamily: "'Cinzel', serif", fontSize: '10px', letterSpacing: '1px', color }}>
        {streak > 0 ? `${streak} DAY STREAK` : label.toUpperCase()}
      </span>
    </div>
  );
}

// Hook to update streak on each visit
export function useStreak() {
  const { user, userProfile, updateUserProfile } = useAuth();

  useEffect(() => {
    if (!user || !userProfile) return;

    async function updateStreak() {
      try {
        const today = new Date().toDateString();
        const lastVisit = userProfile.lastVisit ? new Date(userProfile.lastVisit).toDateString() : null;

        if (lastVisit === today) return; // Already visited today

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const wasYesterday = lastVisit === yesterday.toDateString();

        const newStreak = wasYesterday ? (userProfile.streak || 0) + 1 : 1;

        // Check for new badges
        const badges = [...(userProfile.badges || [])];
        if (newStreak >= 3 && !badges.includes('bronze_reader'))  badges.push('bronze_reader');
        if (newStreak >= 7 && !badges.includes('silver_reader'))  badges.push('silver_reader');
        if (newStreak >= 30 && !badges.includes('gold_reader'))   badges.push('gold_reader');
        if (newStreak >= 100 && !badges.includes('legend_reader'))badges.push('legend_reader');

        await updateUserProfile(user.uid, {
          streak: newStreak,
          lastVisit: new Date().toISOString(),
          badges,
        });
      } catch (err) { console.error(err); }
    }

    updateStreak();
  }, [user, userProfile]);
}
