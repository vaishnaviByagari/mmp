const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

// Get all blood requests
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('requests').get();
    const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new blood request
router.post('/', async (req, res) => {
  try {
    const requestData = {
      ...req.body,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    const docRef = await db.collection('requests').add(requestData);
    res.status(201).json({ 
      success: true, 
      message: 'Request created successfully',
      id: docRef.id 
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update request status
router.patch('/:id', async (req, res) => {
  try {
    await db.collection('requests').doc(req.params.id).update({
      status: req.body.status,
      updatedAt: new Date().toISOString()
    });
    res.json({ success: true, message: 'Request updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
