import * as admin from "firebase-admin"

// Prevent double-initialization errors during Next.js local development hot-reloads
if (!admin.apps.length) {
  try {
    // Look for credentials inside environment variables first (best practice for Vercel/production)
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY

    if (serviceAccountKey) {
      const serviceAccount = JSON.parse(serviceAccountKey)
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      })
      console.log("Firebase Admin: Initialized successfully via environment credentials.")
    } else {
      // Local fallback placeholder for developer serviceAccountKey.json
      // Replace with your real service key file mapping under local environments
      console.warn(
        "Firebase Admin: FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not defined. Admin functionality will be in standby."
      )
    }
  } catch (error) {
    console.error("Firebase Admin initialization error:", error)
  }
}

export const adminApp = admin
export default admin
