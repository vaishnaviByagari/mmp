# Testing Multi-Tenancy - Step by Step Guide

## Prerequisites
✅ Firestore rules must be published (see MULTI_TENANCY_COMPLETE.md)

## Test Scenario

### Step 1: Create First Organization Account
1. Open your app: `http://localhost:3000` (or your deployed URL)
2. Click "Sign Up"
3. Create account:
   - Email: `hospital-a@test.com`
   - Password: `test123456`
4. You'll be redirected to the donor page

### Step 2: Add Data for Hospital A
1. Click "Register Donor / Source"
2. Add a donor:
   - Name: `Alice Johnson`
   - Blood Type: `A+`
   - Source: `Hospital`
   - Location: `Hospital A - Ward 1`
   - Contact: `111-111-1111`
   - Eligibility: `Eligible`
3. Click "Save"

4. Update inventory:
   - Click on the `A+` blood card
   - Change units to: `50`
   - Reason: `New Donation Received`
   - Click "Update Stock"

5. Note what you see:
   - ✅ 1 donor in the table
   - ✅ A+ inventory shows 50 units
   - ✅ Activity feed shows your actions

### Step 3: Logout
1. Click on your avatar (top right)
2. Confirm logout

### Step 4: Create Second Organization Account
1. Click "Sign Up"
2. Create account:
   - Email: `bloodbank-b@test.com`
   - Password: `test123456`
3. You'll be redirected to the donor page

### Step 5: Verify Data Isolation
**EXPECTED RESULTS:**
- ❌ NO donors in the table (should be empty)
- ✅ Inventory shows default values (NOT 50 for A+)
- ❌ NO activity from Hospital A
- ✅ Message: "No donors found. Click Register Donor to add one."

**This proves multi-tenancy is working!**

### Step 6: Add Data for Blood Bank B
1. Click "Register Donor / Source"
2. Add a different donor:
   - Name: `Bob Smith`
   - Blood Type: `O-`
   - Source: `Blood Bank`
   - Location: `Blood Bank B - Main`
   - Contact: `222-222-2222`
   - Eligibility: `Eligible`
3. Click "Save"

4. Update inventory:
   - Click on the `O-` blood card
   - Change units to: `25`
   - Reason: `New Donation Received`
   - Click "Update Stock"

### Step 7: Switch Back to Hospital A
1. Logout
2. Login with: `hospital-a@test.com` / `test123456`

**EXPECTED RESULTS:**
- ✅ See ONLY Alice Johnson (NOT Bob Smith)
- ✅ A+ inventory shows 50 units (NOT default)
- ✅ O- inventory shows default (NOT 25)
- ✅ Activity feed shows only Hospital A's actions

### Step 8: Switch Back to Blood Bank B
1. Logout
2. Login with: `bloodbank-b@test.com` / `test123456`

**EXPECTED RESULTS:**
- ✅ See ONLY Bob Smith (NOT Alice Johnson)
- ✅ O- inventory shows 25 units
- ✅ A+ inventory shows default (NOT 50)
- ✅ Activity feed shows only Blood Bank B's actions

## ✅ Success Criteria

If all the above works correctly, your multi-tenancy is working perfectly!

Each organization has:
- ✅ Their own donors
- ✅ Their own inventory
- ✅ Their own activity logs
- ✅ Their own camps
- ✅ Complete data isolation

## 🚨 Troubleshooting

### Problem: Seeing other users' data
**Solution:** Firestore rules not published
1. Go to Firebase Console
2. Firestore Database → Rules tab
3. Copy rules from `firestore.rules`
4. Click Publish

### Problem: "Missing or insufficient permissions"
**Solution:** Old data without userId field
1. Go to Firebase Console → Firestore Database
2. Delete all documents in: donors, inventory, camps, activity
3. Refresh your app and try again

### Problem: Can't see my own data
**Solution:** Check browser console for errors
1. Press F12 to open DevTools
2. Check Console tab for errors
3. Look for authentication or permission errors

## Database Structure

After testing, your Firestore should look like this:

```
donors/
  ├── doc1: { userId: "hospital-a-uid", name: "Alice Johnson", ... }
  └── doc2: { userId: "bloodbank-b-uid", name: "Bob Smith", ... }

inventory/
  ├── hospital-a-uid_A+: { userId: "hospital-a-uid", units: 50, ... }
  ├── hospital-a-uid_B+: { userId: "hospital-a-uid", units: 145, ... }
  ├── bloodbank-b-uid_O-: { userId: "bloodbank-b-uid", units: 25, ... }
  └── bloodbank-b-uid_A+: { userId: "bloodbank-b-uid", units: 145, ... }

activity/
  ├── doc1: { userId: "hospital-a-uid", message: "...", ... }
  └── doc2: { userId: "bloodbank-b-uid", message: "...", ... }

camps/
  ├── doc1: { userId: "hospital-a-uid", name: "Community Blood Drive", ... }
  └── doc2: { userId: "bloodbank-b-uid", name: "Hospital Blood Camp", ... }
```

Each user's data is completely isolated!
