# Firebase Setup Guide

## Step-by-Step Instructions

### 1. Download Firebase Service Account Key

#### Visual Guide:

1. **Open Firebase Console**
   ```
   https://console.firebase.google.com/
   ```

2. **Select Your Project**
   - Click on `blood-1f0c6` project

3. **Go to Project Settings**
   - Click the ⚙️ gear icon next to "Project Overview" (top left)
   - Select "Project settings" from dropdown

4. **Navigate to Service Accounts Tab**
   - You'll see several tabs: General, Service accounts, Cloud Messaging, etc.
   - Click on "Service accounts" tab

5. **Generate New Private Key**
   - Scroll down to "Firebase Admin SDK" section
   - You'll see a button: "Generate new private key"
   - Click it
   - A warning dialog appears: "Generate new private key?"
   - Click "Generate key" button
   - A JSON file will automatically download (e.g., `blood-1f0c6-firebase-adminsdk-xxxxx.json`)

6. **Save the File**
   - Rename the downloaded file to: `firebase-service-account.json`
   - Move it to your project root directory:
   ```
   blood-donation-system/
   ├── firebase-service-account.json  ← Put it here!
   ├── backend/
   ├── frontend/
   ├── server.js
   └── package.json
   ```

### 2. Enable Firebase Services

#### Enable Authentication:
1. In Firebase Console, click "Authentication" in left sidebar
2. Click "Get started" if not already enabled
3. Go to "Sign-in method" tab
4. Click on "Email/Password"
5. Toggle "Enable" switch
6. Click "Save"

#### Enable Firestore Database:
1. Click "Firestore Database" in left sidebar
2. Click "Create database"
3. Choose "Start in production mode" (we'll add rules later)
4. Select a location (choose closest to your users)
5. Click "Enable"

#### Create Collections:
Once Firestore is enabled, create these collections:
1. Click "Start collection"
2. Create these collections (one by one):
   - `users` - User profiles
   - `donors` - Donor information
   - `requests` - Blood requests
   - `inventory` - Blood inventory

For each collection, add a dummy document first (you can delete it later):
- Document ID: `dummy`
- Field: `test` (string) = `"test"`

### 3. Install Dependencies

Open terminal in project root and run:
```bash
npm install
```

### 4. Verify Setup

Run the server:
```bash
npm run dev
```

You should see:
```
✅ Firebase Admin initialized with service account
Server running on http://localhost:3000
```

If you see warnings about missing service account, go back to Step 1.

### 5. Test the Application

Open browser and go to:
```
http://localhost:3000
```

## Troubleshooting

### Error: "firebase-service-account.json not found"
- Make sure the file is in the root directory
- Check the filename is exactly: `firebase-service-account.json`
- Restart the server after adding the file

### Error: "Permission denied"
- Make sure you enabled Firestore Database
- Check Firestore Rules (temporarily set to allow all for testing):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;  // Change this in production!
    }
  }
}
```

### Error: "Auth domain not authorized"
- Go to Firebase Console > Authentication > Settings
- Add `localhost` to authorized domains

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `firebase-service-account.json` to Git (already in .gitignore)
- Never share this file publicly
- In production, use environment variables or secure secret management
- Update Firestore security rules before deploying

## Next Steps

Once setup is complete:
1. ✅ Test user registration at `/signup.html`
2. ✅ Test login at `/login.html`
3. ✅ Access donor dashboard at `/donor_page.html`
4. 🔒 Set up proper Firestore security rules
5. 🚀 Deploy to production
