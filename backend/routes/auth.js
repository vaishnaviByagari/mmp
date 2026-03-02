const express = require('express');
const router = express.Router();
const { auth, db } = require('../config/firebase');

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName, userType, phone } = req.body;

    // Create user in Firebase Auth
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: fullName
    });

    // Store additional user data in Firestore
    await db.collection('users').doc(userRecord.uid).set({
      email,
      fullName,
      userType,
      phone,
      createdAt: new Date().toISOString()
    });

    res.status(201).json({ 
      success: true, 
      message: 'User registered successfully',
      uid: userRecord.uid 
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Login (client-side handles Firebase Auth)
router.post('/login', async (req, res) => {
  try {
    const { idToken } = req.body;
    
    // Verify the ID token
    const decodedToken = await auth.verifyIdToken(idToken);
    const uid = decodedToken.uid;

    // Get user data
    const userDoc = await db.collection('users').doc(uid).get();
    
    res.json({ 
      success: true, 
      user: userDoc.data() 
    });
  } catch (error) {
    res.status(401).json({ success: false, error: error.message });
  }
});

module.exports = router;
