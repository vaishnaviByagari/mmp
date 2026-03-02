const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

// Get all donors
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('donors').get();
    const donors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, donors });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Register new donor
router.post('/', async (req, res) => {
  try {
    const donorData = {
      ...req.body,
      createdAt: new Date().toISOString()
    };
    
    const docRef = await db.collection('donors').add(donorData);
    res.status(201).json({ 
      success: true, 
      message: 'Donor registered successfully',
      id: docRef.id 
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update donor
router.put('/:id', async (req, res) => {
  try {
    await db.collection('donors').doc(req.params.id).update(req.body);
    res.json({ success: true, message: 'Donor updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete donor
router.delete('/:id', async (req, res) => {
  try {
    await db.collection('donors').doc(req.params.id).delete();
    res.json({ success: true, message: 'Donor deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
