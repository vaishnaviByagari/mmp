const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

// Check if service account file exists
const serviceAccountPath = path.join(__dirname, '../../firebase-service-account.json.json');
const hasServiceAccount = fs.existsSync(serviceAccountPath);

if (hasServiceAccount) {
  // Initialize with service account (recommended for production)
  const serviceAccount = require('../../firebase-service-account.json.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: `https://${process.env.FIREBASE_PROJECT_ID || 'blood-1f0c6'}.firebaseio.com`
  });
  console.log('✅ Firebase Admin initialized with service account');
} else {
  // Fallback: Initialize without credentials (limited functionality)
  console.warn('⚠️  firebase-service-account.json not found!');
  console.warn('⚠️  Please download it from Firebase Console > Project Settings > Service Accounts');
  console.warn('⚠️  Some features may not work without proper credentials');
  
  // Initialize with minimal config for development
  admin.initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || 'blood-1f0c6'
  });
}

const db = admin.firestore();
const auth = admin.auth();

// Client-side Firebase config (for reference)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID
};

module.exports = { admin, db, auth, firebaseConfig };
