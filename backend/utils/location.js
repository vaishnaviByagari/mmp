/**
 * Location Utilities for Geocoding and Distance Calculation
 * Uses OpenStreetMap Nominatim API for geocoding
 */

const https = require('https');

/**
 * Geocode an address to latitude and longitude
 * @param {string} address - Full address to geocode
 * @returns {Promise<{lat: number, lon: number}>}
 */
async function geocodeAddress(address) {
  return new Promise((resolve, reject) => {
    if (!address || address.trim() === '') {
      return reject(new Error('Address is required'));
    }

    const encodedAddress = encodeURIComponent(address.trim());
    const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`;

    const options = {
      headers: {
        'User-Agent': 'LifeSavingOptimizer/1.0 (Blood Donation System)'
      }
    };

    https.get(url, options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const results = JSON.parse(data);
          
          if (results && results.length > 0) {
            resolve({
              lat: parseFloat(results[0].lat),
              lon: parseFloat(results[0].lon),
              displayName: results[0].display_name
            });
          } else {
            reject(new Error('Address not found. Please provide a more specific address.'));
          }
        } catch (error) {
          reject(new Error('Failed to parse geocoding response'));
        }
      });
    }).on('error', (error) => {
      reject(new Error('Geocoding request failed: ' + error.message));
    });
  });
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Find nearest blood banks with compatible blood and sufficient stock
 * @param {Object} hospital - Hospital object with lat/lon
 * @param {Array} bloodBanks - Array of blood bank objects
 * @param {string} bloodGroup - Required blood group
 * @param {number} unitsRequired - Number of units needed
 * @param {number} limit - Maximum number of results (default: 6)
 * @returns {Array} Sorted array of nearest compatible blood banks
 */
function findNearestBloodBanks(hospital, bloodBanks, bloodGroup, unitsRequired, limit = 6) {
  if (!hospital.latitude || !hospital.longitude) {
    throw new Error('Hospital coordinates are required');
  }

  // Filter compatible blood banks
  const compatible = bloodBanks.filter(bank => {
    // Check if bank is active
    if (bank.status !== 'active') return false;
    
    // Check if bank has coordinates
    if (!bank.latitude || !bank.longitude) return false;
    
    // Check if bank has the required blood group
    const inventory = bank.inventory || {};
    const availableUnits = inventory[bloodGroup] || 0;
    
    // Check if sufficient stock
    return availableUnits >= unitsRequired;
  });

  // Calculate distance for each compatible bank
  const banksWithDistance = compatible.map(bank => ({
    ...bank,
    distance: calculateDistance(
      hospital.latitude,
      hospital.longitude,
      bank.latitude,
      bank.longitude
    )
  }));

  // Sort by distance (nearest first)
  banksWithDistance.sort((a, b) => a.distance - b.distance);

  // Return top N results
  return banksWithDistance.slice(0, limit);
}

/**
 * Get compatible blood groups for a given blood type
 * @param {string} bloodGroup - Blood group (e.g., "A+", "O-")
 * @returns {Array<string>} Array of compatible blood groups
 */
function getCompatibleBloodGroups(bloodGroup) {
  const compatibility = {
    'A+': ['A+', 'A-', 'O+', 'O-'],
    'A-': ['A-', 'O-'],
    'B+': ['B+', 'B-', 'O+', 'O-'],
    'B-': ['B-', 'O-'],
    'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal recipient
    'AB-': ['A-', 'B-', 'AB-', 'O-'],
    'O+': ['O+', 'O-'],
    'O-': ['O-'] // Universal donor
  };
  
  return compatibility[bloodGroup] || [bloodGroup];
}

module.exports = {
  geocodeAddress,
  calculateDistance,
  findNearestBloodBanks,
  getCompatibleBloodGroups
};
