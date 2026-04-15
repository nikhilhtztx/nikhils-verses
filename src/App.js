import React, { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import './styles/global.css';

import LoadingScreen   from './components/LoadingScreen';
import MistBackground  from './components/MistBackground';
import Sidebar         from './components/Sidebar';
import CustomCursor    from './components/CustomCursor';
import { useStreak }   from './components/Gamification';

import FeedPage        from './pages/FeedPage';
import WritePage       from './pages/WritePage';
import LoginPage       from './pages/LoginPage';
import OnboardingPage  from './pages/OnboardingPage';
import AdminPage       from './pages/AdminPage';
import PoetPage        from './pages/PoetPage';
import CollaboratePage from './pages/CollaboratePage';
import SurprisePage    from './pages/SurprisePage';
import LeaderboardPage from './pages/LeaderboardPage';
import PoemDetailPage  from './pages/PoemDetailPage';
import ChatPage        from './pages/ChatPage';
import ProfilePage     from './pages/ProfilePage';
import StatsPage       from './pages/StatsPage';
import SavedPage       from './pages/SavedPage';
import NotFoundPage    from './pages/NotFoundPage';

function StreakUpdater() { useStreak(); return null; }

function AppLayout() {
  const location = useLocation();
  const noSidebar = ['/login', '/onboarding'].includes(location.pathname);
  return (
    <div className="app-layout">
      <MistBackground />
      <StreakUpdater />
      {!noSidebar && <Sidebar />}
      <main className="main-content" style={{ position:'relative', zIndex:1 }}>
        <Routes>
          <Route path="/"            element={<FeedPage />} />
          <Route path="/write"       element={<WritePage />} />
          <Route path="/collaborate" element={<CollaboratePage />} />
          <Route path="/surprise"    element={<SurprisePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/poem/:id"    element={<PoemDetailPage />} />
          <Route path="/chat"        element={<ChatPage />} />
          <Route path="/profile"     element={<ProfilePage />} />
          <Route path="/saved"       element={<SavedPage />} />
          <Route path="/login"       element={<LoginPage />} />
          <Route path="/onboarding"  element={<OnboardingPage />} />
          <Route path="/admin"       element={<AdminPage />} />
          <Route path="/admin/stats" element={<StatsPage />} />
          <Route path="/poet"        element={<PoetPage />} />
          <Route path="*"            element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const [showLoading, setShowLoading] = useState(true);
  const handleLoadingDone = useCallback(() => setShowLoading(false), []);
  return (
    <AuthProvider>
      <BrowserRouter>
        <CustomCursor />
        {showLoading && <LoadingScreen onDone={handleLoadingDone} />}
        <div style={{ opacity: showLoading ? 0 : 1, transition:'opacity 0.5s ease' }}>
          <AppLayout />
        </div>
        <Toaster position="bottom-right" toastOptions={{
          style: {
            background:'rgba(15,15,30,0.95)',
            border:'1px solid rgba(201,168,76,0.2)',
            color:'#F0E6D3',
            fontFamily:"'Cormorant Garamond',serif",
            fontSize:'16px',
            backdropFilter:'blur(20px)',
          },
        }} />
      </BrowserRouter>
    </AuthProvider>
  );
}
