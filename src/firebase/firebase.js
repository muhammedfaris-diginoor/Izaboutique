import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCdYYMExdqiTj39dJ8XHL-j2Vs95iOoTa4",
  authDomain: "iza-boutique.firebaseapp.com",
  projectId: "iza-boutique",
  storageBucket: "iza-boutique.firebasestorage.app",
  messagingSenderId: "432925549163",
  appId: "1:432925549163:web:7b3ef99c50d2d63321472e",
  measurementId: "G-9CSK5D0L26"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
