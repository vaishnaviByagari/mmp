# Delete All Camps Except Raktkosh

## Quick Instructions

Follow these steps to delete all duplicate camps and keep only "raktkosh":

### Step 1: Run the Cleanup Script

```bash
node cleanup-camps.js
```

### Step 2: Verify in Your App

1. Refresh your browser
2. Go to Donation Camps tab
3. You should see only the "raktkosh" camp

---

## What the Script Does

The script will:
1. ✅ Connect to your Firebase database
2. ✅ Fetch all camps from the `camps` collection
3. ✅ Check each camp's name
4. ✅ Keep any camp with "raktkosh" in the name (case-insensitive)
5. ✅ Delete all other camps
6. ✅ Show you a summary of what was deleted

## Expected Output

```
🔍 Fetching all camps...
📊 Found 7 camps total
🗑️  Deleting: Community Blood Drive (ID: abc123...)
🗑️  Deleting: Hospital Blood Camp (ID: def456...)
✅ Keeping: raktkosh (ID: ghi789...)
🗑️  Deleting: Community Blood Drive (ID: jkl012...)
🗑️  Deleting: Hospital Blood Camp (ID: mno345...)
🗑️  Deleting: Community Blood Drive (ID: pqr678...)
🗑️  Deleting: Hospital Blood Camp (ID: stu901...)

✨ Cleanup complete!
📌 Kept: 1 camp(s)
🗑️  Deleted: 6 camp(s)
```

## Alternative: Manual Deletion via Firebase Console

If you prefer to delete manually:

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select project: **blood-1f0c6**

2. **Open Firestore Database**
   - Click **Firestore Database** in left menu
   - Click on **camps** collection

3. **Delete Each Camp**
   - Click on each camp document (except raktkosh)
   - Click the trash icon at the top
   - Confirm deletion
   - Repeat for all camps except raktkosh

## Alternative: Use Delete Buttons in Your App

If the camps were created by your account:

1. **Login to your app**
2. **Go to Donation Camps tab**
3. **Look for 🗑️ Delete buttons** on camps you created
4. **Click delete** on each camp except raktkosh
5. **Confirm each deletion**

Note: Delete buttons only appear on camps YOU created. For camps created by other accounts or the old initialization function, use the script or Firebase Console.

## Troubleshooting

### Error: "Cannot find module 'firebase-admin'"

Install Firebase Admin SDK:
```bash
npm install firebase-admin
```

### Error: "Cannot find module './firebase-service-account.json.json'"

Make sure your Firebase service account key file exists:
- File should be named: `firebase-service-account.json.json`
- Should be in the root directory
- If missing, download from Firebase Console → Project Settings → Service Accounts

### Error: "Permission denied"

Make sure your Firebase service account has the correct permissions:
1. Go to Firebase Console
2. Project Settings → Service Accounts
3. Verify the service account has "Firebase Admin SDK" role

### Script runs but nothing happens

Check that:
1. The script connected to the correct Firebase project
2. The camps collection exists in Firestore
3. You have internet connection

## Safety Features

The script is safe because:
- ✅ Only deletes camps (doesn't touch donors, inventory, or activity)
- ✅ Keeps any camp with "raktkosh" in the name
- ✅ Shows you what it's doing before deleting
- ✅ Provides a summary of actions taken

## After Cleanup

Once the cleanup is complete:

1. **Refresh your app** (Ctrl+Shift+R or Cmd+Shift+R)
2. **Verify only raktkosh camp appears**
3. **Test creating a new camp** to ensure everything works
4. **Delete the cleanup script** if you don't need it anymore:
   ```bash
   rm cleanup-camps.js
   ```

## Summary

Run `node cleanup-camps.js` to automatically delete all camps except raktkosh. The script is safe, shows you what it's doing, and provides a summary when complete.
