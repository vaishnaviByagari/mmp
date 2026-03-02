// Quick setup checker script
const fs = require('fs');
const path = require('path');

console.log('\n🔍 Checking Firebase Setup...\n');

const checks = [
  {
    name: 'firebase-service-account.json.json',
    path: './firebase-service-account.json.json',
    required: true,
    message: 'Download from Firebase Console > Project Settings > Service Accounts'
  },
  {
    name: '.env file',
    path: './.env',
    required: true,
    message: 'Should contain Firebase configuration'
  },
  {
    name: 'node_modules',
    path: './node_modules',
    required: true,
    message: 'Run: npm install'
  }
];

let allGood = true;

checks.forEach(check => {
  const exists = fs.existsSync(path.join(__dirname, check.path));
  
  if (exists) {
    console.log(`✅ ${check.name} - Found`);
  } else {
    console.log(`❌ ${check.name} - Missing`);
    console.log(`   → ${check.message}\n`);
    if (check.required) allGood = false;
  }
});

console.log('\n' + '='.repeat(50));

if (allGood) {
  console.log('✅ Setup looks good! Run: npm run dev');
} else {
  console.log('⚠️  Please complete the missing steps above');
  console.log('📖 See SETUP_GUIDE.md for detailed instructions');
}

console.log('='.repeat(50) + '\n');
