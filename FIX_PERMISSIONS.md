# Fix Firestore Permission Errors

## Problem
You're seeing "Missing or insufficient permissions" errors because Firestore security rules are blocking access.

## Solution: Update Firestore Rules

### Step 1: Go to Firebase Console

1. Open: https://console.firebase.google.com/project/blood-1f0c6/firestore/rules
2. Or navigate: Firebase Console → Firestore Database → Rules tab

### Step 2: Replace the Rules

Copy and paste these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 3: Publish

1. Click the "Publish" button
2. Wait for confirmation message
3. Refresh your application

### Step 4: Test

1. Reload your application: http://localhost:3000
2. Login with: jahnavimaddi807@gmail.com
3. Try adding a donor
4. Should work now! ✅

## What These Rules Do

```javascript
allow read, write: if request.auth != null;
```

This means:
- ✅ Any authenticated (logged in) user can read data
- ✅ Any authenticated user can write data
- ❌ Non-authenticated users cannot access data

## Visual Guide

### Before (Default Rules - Too Restrictive):
```
Firebase Console → Firestore → Rules

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;  ← This blocks everything!
    }
  }
}
```

### After (Allow Authenticated Users):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;  ← This allows logged-in users!
    }
  }
}
```

## Alternative: More Secure Rules (Production)

For production, use more specific rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users can read all, write their own
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Authenticated users can manage donors
    match /donors/{donorId} {
      allow read, write: if request.auth != null;
    }
    
    // Authenticated users can manage requests
    match /requests/{requestId} {
      allow read, write: if request.auth != null;
    }
    
    // Authenticated users can manage inventory
    match /inventory/{bloodType} {
      allow read, write: if request.auth != null;
    }
    
    // Authenticated users can read/create activity
    match /activity/{activityId} {
      allow read, create: if request.auth != null;
    }
  }
}
```

## Troubleshooting

### Still Getting Errors?

1. **Check if rules are published:**
   - Look for green "Published" status in Firebase Console
   - Wait 1-2 minutes for rules to propagate

2. **Verify user is logged in:**
   - Open browser console (F12)
   - Look for "User logged in: [email]" message
   - If not logged in, logout and login again

3. **Clear browser cache:**
   - Press Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)
   - Clear cached data
   - Reload page

4. **Check Firebase Console:**
   - Go to Authentication tab
   - Verify your user exists
   - Check if email is verified (not required but good to know)

5. **Test with Firebase Console:**
   - Go to Firestore Database → Data tab
   - Try manually adding a document
   - If you can't, there's a project-level permission issue

### Common Mistakes

❌ **Forgot to publish rules**
- Rules are in draft mode until you click "Publish"

❌ **Wrong project**
- Make sure you're in project: blood-1f0c6

❌ **User not authenticated**
- Logout and login again
- Check browser console for auth errors

❌ **Typo in rules**
- Copy-paste the rules exactly as shown
- Check for syntax errors (red underlines)

## Quick Test

After updating rules, test in browser console:

```javascript
// Open browser console (F12)
// This should work now:
firebase.auth().currentUser
// Should show: User object with email

// Try reading from Firestore:
firebase.firestore().collection('donors').get()
// Should return: QuerySnapshot (not permission error)
```

## Need More Help?

1. **Check Firebase Console Logs:**
   - Firebase Console → Firestore → Usage tab
   - Look for denied requests

2. **Enable Debug Mode:**
   - Open browser console
   - Look for red error messages
   - Share the full error message

3. **Verify Collections Exist:**
   - Firebase Console → Firestore → Data tab
   - Make sure these collections exist:
     - users
     - donors
     - requests
     - inventory
     - activity

## Success Checklist

- [ ] Opened Firebase Console
- [ ] Navigated to Firestore Rules
- [ ] Copied and pasted new rules
- [ ] Clicked "Publish"
- [ ] Waited for confirmation
- [ ] Refreshed application
- [ ] Logged in successfully
- [ ] Can add donors without errors
- [ ] Can view donors list
- [ ] Can create blood requests

Once all checked, you're good to go! 🎉

## Security Note

The simple rule `allow read, write: if request.auth != null;` is fine for:
- ✅ Development
- ✅ Testing
- ✅ Small internal applications
- ✅ Trusted user base

For production with untrusted users, use more specific rules to:
- Limit what users can read
- Restrict what users can write
- Add field-level validation
- Implement role-based access

See `firestore.rules` file for production-ready rules.
