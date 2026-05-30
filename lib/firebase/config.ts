import { initializeApp, getApps, getApp } from "firebase/app"
import { getAnalytics, isSupported, Analytics } from "firebase/analytics"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getDatabase } from "firebase/database"

const firebaseConfig = {
  apiKey: "AIzaSyC9aMUeWpGi8UlY4JnKjZRo9U_eRVvrIGc",
  authDomain: "black-ticket-dccb4.firebaseapp.com",
  projectId: "black-ticket-dccb4",
  storageBucket: "black-ticket-dccb4.firebasestorage.app",
  messagingSenderId: "739224718866",
  appId: "1:739224718866:web:4ab1e5fac0d563746892cb",
  measurementId: "G-7XS8K4Q95J"
}

// Initialize Firebase (safeguard against double-init on client hot reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()

// Safely initialize analytics only on client-side browser environments
let analytics: Analytics | null = null

if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app)
    }
  })
}

// Initialize and export services with client-side checks for Next.js SSR compilation safety
export const auth = typeof window !== "undefined" ? getAuth(app) : null
export const db = typeof window !== "undefined" ? getFirestore(app) : null
export const rtdb = typeof window !== "undefined" ? getDatabase(app) : null

export { app, analytics }
export default app

