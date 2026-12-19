import { initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  collection,
  doc as fsDoc,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Capacitor } from '@capacitor/core';

const firebaseConfig = {
  apiKey: "AIzaSyBS3zKEA6zosmy8tLRTyJ38BPLlUQS30gU",
  authDomain: "iris-clinic-app.firebaseapp.com",
  projectId: "iris-clinic-app",
  storageBucket: "iris-clinic-app.firebasestorage.app",
  messagingSenderId: "372749467528",
  appId: "1:372749467528:web:1e90ecab74274ec965843d",
  measurementId: "G-BQW1W46XSH"
};

const app = initializeApp(firebaseConfig);
export { app };

// On iOS/Android Capacitor WKWebView, IndexedDB persistence in getAuth() hangs indefinitely.
// Using browserLocalPersistence + Firestore long-polling fixes instant login & data load on iPhone!
const isNative = typeof window !== 'undefined' && Capacitor.isNativePlatform();

let authInstance;
if (isNative) {
  try {
    authInstance = initializeAuth(app, { persistence: browserLocalPersistence });
  } catch {
    authInstance = getAuth(app);
  }
} else {
  authInstance = getAuth(app);
}
export const auth = authInstance;

let dbInstance;
if (isNative) {
  try {
    dbInstance = initializeFirestore(app, { experimentalForceLongPolling: true }, "iris-care");
  } catch {
    dbInstance = getFirestore(app, "iris-care");
  }
} else {
  dbInstance = getFirestore(app, "iris-care");
}
export const db = dbInstance;
export const storage = getStorage(app);

const rawAppId = typeof __app_id !== 'undefined' ? __app_id : 'iris-clinic-app';
export const appId = String(rawAppId).replace(/\//g, '_');

export const getAppCollection = (name) => collection(db, name);
export const getAppDoc = (name, id) => fsDoc(db, name, id);
