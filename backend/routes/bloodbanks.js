const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { geocodeAddress, calculateDistance, findNearestBloodBanks } = require('../utils/location');

// Get all blood banks
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('bloodBanks').get();
    const bloodBanks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, bloodBanks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Register new blood bank
router.post('/', async (req, res) => {
  try {
    const { name, address, contact, email, inventory } = req.body;
    
    if (!name || !address) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and address are required' 
      });
    }

    // Geocode the address
    console.log('Geocoding address:', address);
    const coordinates = await geocodeAddress(address);
    
    const bloodBankData = {
      name,
      address,
      contact: contact || '',
      email: email || '',
      latitude: coordinates.lat,
      longitude: coordinates.lon,
      displayAddress: coordinates.displayName,
      inventory: inventory || {
        'A+': 0, 'A-': 0,
        'B+': 0, 'B-': 0,
        'O+': 0, 'O-': 0,
        'AB+': 0, 'AB-': 0
      },
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const docRef = await db.collection('bloodBanks').add(bloodBankData);
    
    res.status(201).json({ 
      success: true, 
      message: 'Blood bank registered successfully',
      id: docRef.id,
      coordinates: { lat: coordinates.lat, lon: coordinates.lon }
    });
  } catch (error) {
    console.error('Error registering blood bank:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update blood bank inventory
router.patch('/:id/inventory', async (req, res) => {
  try {
    const { bloodGroup, units } = req.body;
    
    if (!bloodGroup || units === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Blood group and units are required' 
      });
    }

    const bloodBankRef = db.collection('bloodBanks').doc(req.params.id);
    const doc = await bloodBankRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({ 
        success: false, 
        error: 'Blood bank not found' 
      });
    }

    const currentInventory = doc.data().inventory || {};
    currentInventory[bloodGroup] = parseInt(units);

    await bloodBankRef.update({
      inventory: currentInventory,
      updatedAt: new Date().toISOString()
    });

    res.json({ 
      success: true, 
      message: 'Inventory updated successfully',
      inventory: currentInventory
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Find nearest blood banks for a request
router.post('/find-nearest', async (req, res) => {
  try {
    const { hospitalAddress, bloodGroup, unitsRequired, limit } = req.body;
    
    if (!hospitalAddress || !bloodGroup || !unitsRequired) {
      return res.status(400).json({ 
        success: false, 
        error: 'Hospital address, blood group, and units required are mandatory' 
      });
    }

    // Geocode hospital address
    console.log('Geocoding hospital address:', hospitalAddress);
    const hospitalCoords = await geocodeAddress(hospitalAddress);
    
    const hospital = {
      latitude: hospitalCoords.lat,
      longitude: hospitalCoords.lon,
      address: hospitalAddress
    };

    // Get all blood banks
    const snapshot = await db.collection('bloodBanks').get();
    const bloodBanks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Find nearest compatible blood banks
    const nearestBanks = findNearestBloodBanks(
      hospital,
      bloodBanks,
      bloodGroup,
      parseInt(unitsRequired),
      limit || 6
    );

    res.json({ 
      success: true, 
      hospital: {
        ...hospital,
        displayAddress: hospitalCoords.displayName
      },
      bloodBanks: nearestBanks,
      count: nearestBanks.length
    });
  } catch (error) {
    console.error('Error finding nearest blood banks:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update blood bank status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Status must be either "active" or "inactive"' 
      });
    }

    await db.collection('bloodBanks').doc(req.params.id).update({
      status,
      updatedAt: new Date().toISOString()
    });

    res.json({ 
      success: true, 
      message: `Blood bank status updated to ${status}`
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Get blood bank by ID
router.get('/:id', async (req, res) => {
  try {
    const doc = await db.collection('bloodBanks').doc(req.params.id).get();
    
    if (!doc.exists) {
      return res.status(404).json({ 
        success: false, 
        error: 'Blood bank not found' 
      });
    }

    res.json({ 
      success: true, 
      bloodBank: { id: doc.id, ...doc.data() }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
