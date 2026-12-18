/**
 * Firebase Integration Module for সহযাত্রী (SOHOJATRI)
 *
 * When you are ready to connect your live Firebase project:
 * 1. Create a `.env` file in the project root (never commit real secrets publicly).
 * 2. Add the following environment variables from your Firebase Console:
 *
 *    VITE_FIREBASE_API_KEY="your_api_key"
 *    VITE_FIREBASE_AUTH_DOMAIN="your_project_id.firebaseapp.com"
 *    VITE_FIREBASE_PROJECT_ID="your_project_id"
 *    VITE_FIREBASE_STORAGE_BUCKET="your_project_id.appspot.com"
 *    VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
 *    VITE_FIREBASE_APP_ID="your_app_id"
 *
 * 3. Enable Authentication (Google + Email/Password) and Firestore Database in Firebase Console.
 * 4. Restart the dev server. The app will automatically detect `isFirebaseConfigured === true`
 *    and switch Auth & Firestore wiring from localStorage mode to your Firebase project.
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
}

export { app, auth, db, googleProvider };
