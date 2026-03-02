# Camp Scheduling Feature ✅

## What Was Added

You can now schedule donation camps that are visible to ALL users!

### New Features:

1. **Schedule Camp Button** - Click "+ Schedule Camp" in the Donation Camps tab
2. **Camp Scheduling Modal** - Beautiful form to enter camp details
3. **Public Camps** - All users can see all camps (promotes collaboration)
4. **Ownership Tracking** - Each camp tracks who created it (userId)
5. **Delete Camps** - Delete button appears only on camps you created
6. **Activity Logging** - Camp scheduling and deletion logged in your activity feed
7. **Real-time Updates** - Camps appear/disappear immediately

## How to Use

### Scheduling a New Camp:

1. **Navigate to Donation Camps Tab**
   - Click on "🏕️ Donation Camps" in the navigation

2. **Click "+ Schedule Camp" Button**
   - Opens the camp scheduling modal

3. **Fill in Camp Details:**
   - **Camp Name**: e.g., "Community Blood Drive 2026"
   - **Organizing Body**: e.g., "Red Cross Society"
   - **Date**: Select the camp date (defaults to tomorrow)
   - **Target Donors**: Number of donors you aim to collect from (e.g., 100)
   - **Location/Venue**: Where the camp will be held
   - **Status**: 
     - Upcoming (default for future camps)
     - Ongoing (for camps currently happening)
     - Completed (for finished camps)

4. **Click "Schedule Camp ✓"**
   - Camp is saved to Firestore
   - Activity is logged to YOUR activity feed
   - Camp appears in the grid for ALL users immediately

### Viewing Camps:

- **All Users Can See All Camps** - This promotes collaboration and awareness
- Each camp card shows:
  - **Camp Name** with status badge (Upcoming/Ongoing/Completed)
  - **Organization** hosting the camp
  - **Date** of the camp
  - **Location** where it will be held
  - **Delete Button** (only visible on camps YOU created)
  - **Statistics**:
    - Registered: Number of people registered
    - Target: Goal number of donors
    - Collected: Units collected (for completed camps)

### Deleting Camps:

**Only camps YOU created will show a delete button:**

1. **Find Your Camp** - Look for camps you scheduled
2. **Click "🗑️ Delete" Button** - Appears in top-right corner of YOUR camps only
3. **Confirm Deletion** - A confirmation dialog will appear
4. **Camp Removed** - Camp is deleted and activity is logged

**Security:**
- ✅ Delete button only appears on camps you created
- ✅ Other users cannot see the delete button on your camps
- ✅ Firestore rules prevent unauthorized deletions
- ✅ Confirmation required before deletion

## Public vs Private Data

### Public (Visible to All Users):
✅ **Donation Camps** - All users can see all camps
- Promotes awareness of blood donation events
- Helps organizations coordinate and avoid conflicts
- Encourages participation across the community

### Private (User-Specific):
🔒 **Donors** - Only you see your donors
🔒 **Inventory** - Only you see your blood inventory
🔒 **Activity Feed** - Only you see your activity logs

## Data Structure

Camps are stored in Firestore with this structure:

```javascript
{
  userId: "user-uid",              // Creator/owner of the camp
  name: "Community Blood Drive",   // Camp name
  organization: "Red Cross",       // Organizing body
  date: "2026-03-15",             // Camp date
  location: "Community Center",    // Venue
  target: 100,                     // Target donors
  status: "upcoming",              // upcoming/ongoing/completed
  registered: 0,                   // Number registered
  collected: 0,                    // Units collected
  createdAt: "2026-02-27T..."     // Timestamp
}
```

## Security Rules

Camps have special security rules:

```javascript
// All authenticated users can READ camps
allow read: if request.auth != null;

// Only the creator can CREATE/UPDATE/DELETE their camps
allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
allow update: if request.auth != null && resource.data.userId == request.auth.uid;
allow delete: if request.auth != null && resource.data.userId == request.auth.uid;
```

This means:
- ✅ Everyone can see all camps
- ✅ Only you can edit/delete camps you created
- ✅ Other users cannot modify your camps

## Activity Logging

When you schedule a camp, an activity entry is created in YOUR activity feed:

```javascript
{
  type: 'camp_scheduled',
  userId: "your-uid",
  campId: "camp-doc-id",
  message: "New camp scheduled: Community Blood Drive on 3/15/2026",
  timestamp: "2026-02-27T..."
}
```

This appears in YOUR Recent Activity feed on the Overview tab (not visible to other users).

## Example Usage

### Example 1: Hospital Blood Camp
```
Camp Name: Hospital Blood Donation Drive
Organizing Body: City General Hospital
Date: 2026-03-20
Target Donors: 80
Location: Hospital Main Lobby
Status: Upcoming
```
→ Visible to ALL users, but only City General Hospital can edit it

### Example 2: Community Event
```
Camp Name: Spring Blood Drive 2026
Organizing Body: Local Community Center
Date: 2026-04-05
Target Donors: 150
Location: Community Center, Main Street
Status: Upcoming
```
→ Visible to ALL users, but only Local Community Center can edit it

### Example 3: Corporate Camp
```
Camp Name: Tech Company Blood Drive
Organizing Body: TechCorp HR Department
Date: 2026-03-10
Target Donors: 50
Location: TechCorp Office, Building A
Status: Upcoming
```
→ Visible to ALL users, but only TechCorp can edit it

## Benefits of Public Camps

1. **Community Awareness** - Everyone knows about upcoming blood donation events
2. **Better Coordination** - Organizations can see what others are doing
3. **Avoid Conflicts** - Prevent scheduling camps on the same dates
4. **Increased Participation** - More visibility = more potential donors
5. **Collaboration** - Organizations can work together

## Future Enhancements (Not Yet Implemented)

Potential features for future development:
- Edit existing camps (only by creator)
- Register for camps (increment registered count)
- Update collected units for completed camps
- Send notifications/reminders for upcoming camps
- Export camp reports
- Camp analytics and statistics
- Filter camps by date, location, or organization
- Search camps
- Camp attendance tracking
- QR code for camp registration

## Testing

To test the public camps feature:

1. **Login as User A**
2. Go to Donation Camps tab
3. Click "+ Schedule Camp"
4. Create a camp (e.g., "Hospital A Blood Drive")
5. Verify the camp appears

6. **Logout and Login as User B**
7. Go to Donation Camps tab
8. **Verify you CAN see User A's camp** ✅
9. Create your own camp (e.g., "Blood Bank B Camp")

10. **Switch back to User A**
11. **Verify you CAN see User B's camp** ✅
12. Both camps should be visible to both users

## Troubleshooting

### Camps not appearing
- Check browser console for errors
- Verify Firestore rules are published
- Ensure you're logged in
- Refresh the page

### "Missing or insufficient permissions" error when reading camps
- Firestore rules need to be published
- Make sure the read rule allows all authenticated users
- See firestore.rules file

### Can't edit someone else's camp
- This is CORRECT behavior
- Only the creator (userId) can edit/delete their camps
- This prevents unauthorized modifications

## Summary

Donation camps are now PUBLIC and visible to all users! This promotes community awareness and collaboration while maintaining security - only the creator can edit or delete their own camps. Your donors, inventory, and activity remain private to your organization.

