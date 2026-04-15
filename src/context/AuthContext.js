import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, googleProvider } from '../firebase/config';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const AuthContext = createContext();
export function useAuth() { return useContext(AuthContext); }

export function AuthProvider({ children }) {
  const [user,        setUser]        = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [isAdmin,     setIsAdmin]     = useState(false);

  // ⚠️  Replace with YOUR Google account email
  const ADMIN_EMAIL = 'nikhil.htztx@gmail.com';

  async function signInWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }

  async function logout() {
    setIsAdmin(false);
    await signOut(auth);
  }

  function verifyAdminPassword(password) {
    if (password === '9837504585@@') { setIsAdmin(true); return true; }
    return false;
  }

  async function fetchUserProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  }

  async function createUserProfile(uid, data) {
    await setDoc(doc(db, 'users', uid), {
      ...data,
      createdAt:  new Date().toISOString(),
      streak:     0,
      lastVisit:  new Date().toISOString(),
      totalLikes: 0,
      badges:     [],
      savedPoems: [],
      onboarded:  true,
    });
  }

  async function updateUserProfile(uid, data) {
    await setDoc(doc(db, 'users', uid), data, { merge: true });
    // refresh local profile
    const updated = await fetchUserProfile(uid);
    setUserProfile(updated);
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const profile = await fetchUserProfile(firebaseUser.uid);
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = {
    user, userProfile, loading, isAdmin,
    signInWithGoogle, logout, verifyAdminPassword,
    fetchUserProfile, createUserProfile, updateUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
