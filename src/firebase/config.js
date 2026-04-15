import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDLnc7lE7r3TayzHN3p88R_Oe_XI3FFKtc",
  authDomain: "nikhilsversesnet.firebaseapp.com",
  projectId: "nikhilsversesnet",
  storageBucket: "nikhilsversesnet.firebasestorage.app",
  messagingSenderId: "878212858051",
  appId: "1:878212858051:web:b0cd38f01beb40153ae276",
  measurementId: "G-SR40GQQM1X"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export default app;
