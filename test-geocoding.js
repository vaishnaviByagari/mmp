/**
 * Test script for geocoding and distance calculation
 * Run with: node test-geocoding.js
 */

const { geocodeAddress, calculateDistance, getCompatibleBloodGroups } = require('./backend/utils/location');

async function testGeocoding() {
  console.log('🧪 Testing Geocoding Service\n');
  console.log('=' .repeat(60));

  // Test 1: Geocode a city
  console.log('\n📍 Test 1: Geocoding "Hyderabad, Telangana, India"');
  try {
    const result1 = await geocodeAddress('Hyderabad, Telangana, India');
    console.log('✅ Success!');
    console.log(`   Latitude: ${result1.lat}`);
    console.log(`   Longitude: ${result1.lon}`);
    console.log(`   Display: ${result1.displayName}`);
  } catch (error) {
    console.log('❌ Error:', error.message);
  }

  // Wait 1 second (rate limiting)
  await new Promise(resolve => setTimeout(resolve, 1100));

  // Test 2: Geocode another location
  console.log('\n📍 Test 2: Geocoding "Mumbai, Maharashtra, India"');
  try {
    const result2 = await geocodeAddress('Mumbai, Maharashtra, India');
    console.log('✅ Success!');
    console.log(`   Latitude: ${result2.lat}`);
    console.log(`   Longitude: ${result2.lon}`);
    console.log(`   Display: ${result2.displayName}`);
  } catch (error) {
    console.log('❌ Error:', error.message);
  }

  // Test 3: Distance calculation
  console.log('\n📏 Test 3: Distance Calculation');
  const hyderabadLat = 17.3850;
  const hyderabadLon = 78.4867;
  const mumbaiLat = 19.0760;
  const mumbaiLon = 72.8777;
  
  const distance = calculateDistance(hyderabadLat, hyderabadLon, mumbaiLat, mumbaiLon);
  console.log(`   Distance from Hyderabad to Mumbai: ${distance} km`);
  console.log('   (Expected: ~710 km)');

  // Test 4: Blood compatibility
  console.log('\n🩸 Test 4: Blood Group Compatibility');
  const bloodGroups = ['A+', 'O-', 'AB+'];
  bloodGroups.forEach(group => {
    const compatible = getCompatibleBloodGroups(group);
    console.log(`   ${group} can receive from: ${compatible.join(', ')}`);
  });

  // Test 5: Invalid address
  console.log('\n📍 Test 5: Invalid Address Handling');
  try {
    await geocodeAddress('');
    console.log('❌ Should have thrown error');
  } catch (error) {
    console.log('✅ Correctly handled:', error.message);
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ All tests completed!\n');
}

// Run tests
testGeocoding().catch(console.error);
