import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const getViteEnv = () => {
  try {
    return typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env
      : {};
  } catch {
    return {};
  }
};

const env = getViteEnv();

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyCy34AEjnJPJg4ORKeuimI6IeqneChTSl0',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'soonsoo-1a335.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'soonsoo-1a335',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'soonsoo-1a335.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '471788442262',
  appId: env.VITE_FIREBASE_APP_ID || '1:471788442262:web:771a9b2a1aee1a400be8b7'
};

export const COLLECTION_NAME = 'weddings';
export const APP_PASSWORD = '0503';
export const AUTH_SESSION_KEY = 'bridal_workflow_unlocked';

let app;
let auth;
let db;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export { app, auth, db };
