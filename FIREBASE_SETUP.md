# সহযাত্রী (SOHOJATRI) — Firebase Setup Guide

The application runs seamlessly out of the box using browser `localStorage` so every feature (Ride Search, Fare Calculator, Map, Ride Board, Chat, Student Verification, and Admin Dashboard) works immediately without external setup.

When you are ready to connect your own Firebase project for live Authentication and Cloud Firestore sync:

## 1. Create a Firebase Project
1. Go to the Firebase Console and create a new project.
2. Register a **Web App** inside Project Settings to get your Firebase SDK config object.

## 2. Add Environment Variables
Create a `.env` file in the root directory of this project and add your keys:

```env
VITE_FIREBASE_API_KEY="YOUR_API_KEY"
VITE_FIREBASE_AUTH_DOMAIN="YOUR_PROJECT.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="YOUR_PROJECT_ID"
VITE_FIREBASE_STORAGE_BUCKET="YOUR_PROJECT.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="YOUR_SENDER_ID"
VITE_FIREBASE_APP_ID="YOUR_APP_ID"
```

*(You can also place these directly inside AI Studio Secrets / environment config.)*

## 3. Enable Services in Firebase Console
- **Authentication**: Enable **Email/Password** and **Google** sign-in providers.
- **Cloud Firestore**: Create a Firestore database in production mode.

## 4. Recommended Firestore Collections
- `users/{uid}` — Student profile, verification status (`unverified` | `pending` | `verified`), role (`student` | `admin`).
- `locations/{locationId}` — Campus locations & verified GPS coordinates.
- `officialFares/{fromId__toId}` — Directional official rickshaw fare entries.
- `settings/rates` — Estimated per-km rates & extra passenger thresholds.
- `rides/{rideId}` — Shared rides and bike pillion posts.
- `threads/{threadId}/messages/{messageId}` — Ride participant chat messages.

## 5. Module Entry Point
All Firebase initialization logic lives in `src/firebase/config.ts`. The module exposes:
- `isFirebaseConfigured`
- `app`
- `auth`
- `db`
- `googleProvider`

Restart the dev server after adding your `.env` values.
