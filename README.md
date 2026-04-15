# Nikhil's Verses 🌙
> Jo kaha nahi, woh yahan hai...

A dark, cinematic poetry website — React + Firebase.

---

## 🚀 Setup in 4 Steps

### 1. Install dependencies
```bash
npm install
```

### 2. Add your profile photo
Copy your photo to:
```
public/nikhil-photo.jpg
```

### 3. Update your email in AuthContext
Open `src/context/AuthContext.js` and replace:
```js
const ADMIN_EMAIL = 'your-email@gmail.com';
```
with your actual Google account email.

### 4. Run locally
```bash
npm start
```
Opens at: http://localhost:3000

---

## 🌐 Deploy to Vercel (Free)

```bash
npm run build
npx vercel --prod
```
OR drag the `build/` folder to vercel.com

---

## 🔐 Admin Access
1. Go to `/admin`
2. Sign in with Google
3. Enter password: `9837504585@@`
4. Full control! 👑

---

## ✅ Features Complete

### Design
- Dark #0A0A14 + Film grain texture
- Glassmorphism cards
- Gold serif + Typewriter fonts
- Mist background animation
- Custom gold cursor
- Smooth fade transitions
- Poetic loading screen
- Emotional 404 page

### Pages (15 total)
- Feed (masonry layout)
- Write poem (6 moods, 4 fonts)
- Poem detail (full view)
- Collaborate
- Surprise Me
- Leaderboard
- Chat / Whisper
- Profile + Badges
- Saved Poems
- The Poet page
- Login + Onboarding
- Admin Panel
- Stats Dashboard

### Features
- Google Sign In
- Onboarding flow
- Poem approval system
- Anonymous / Ghost post
- Mood tags + Language filter
- Daily Stoic quote
- Comments (Instagram style + replies)
- Share as Image (mist reveal)
- WhatsApp + Twitter share
- Focus Mode (fullscreen reading)
- Read Aloud
- QR Code per poem
- Save poems (reading list)
- Copy protection
- Reader streak + Badges (12 types)
- Stats dashboard

### Firebase Collections
- `poems` — all poems
- `users` — user profiles
- `comments` — poem comments
- `conversations` — chat threads
- `messages` — chat messages
- `collaborative` — collab poems
- `settings` — daily quote etc.
