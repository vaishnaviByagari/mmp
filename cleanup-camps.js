// Cleanup script to delete all camps except "raktkosh"
// Run this with: node cleanup-camps.js

const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./firebase-service-account.json.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function cleanupCamps() {
    try {
        console.log('🔍 Fetching all camps...');
        
        // Get all camps
        const campsSnapshot = await db.collection('camps').get();
        
        console.log(`📊 Found ${campsSnapshot.size} camps total`);
        
        let deletedCount = 0;
        let keptCount = 0;
        
        // Process each camp
        for (const doc of campsSnapshot.docs) {
            const campData = doc.data();
            const campName = campData.name || '';
            
            // Check if camp name contains "raktkosh" (case-insensitive)
            if (campName.toLowerCase().includes('raktkosh')) {
                console.log(`✅ Keeping: ${campName} (ID: ${doc.id})`);
                keptCount++;
            } else {
                console.log(`🗑️  Deleting: ${campName} (ID: ${doc.id})`);
                await doc.ref.delete();
                deletedCount++;
            }
        }
        
        console.log('\n✨ Cleanup complete!');
        console.log(`📌 Kept: ${keptCount} camp(s)`);
        console.log(`🗑️  Deleted: ${deletedCount} camp(s)`);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during cleanup:', error);
        process.exit(1);
    }
}

// Run the cleanup
cleanupCamps();
