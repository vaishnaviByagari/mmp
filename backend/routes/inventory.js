const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

// Get blood inventory
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('inventory').get();
    const inventory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, inventory });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update inventory
router.put('/:bloodType', async (req, res) => {
  try {
    const { bloodType } = req.params;
    const { units } = req.body;
    
    await db.collection('inventory').doc(bloodType).set({
      bloodType,
      units,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    res.json({ success: true, message: 'Inventory updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
