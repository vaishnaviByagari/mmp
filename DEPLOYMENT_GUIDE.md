# Deployment Guide

## Complete Feature List

Your blood donation system now includes:

### ✅ Authentication & User Management
- User registration with Firebase Auth
- Email/password login
- Session management
- Protected routes
- User profiles stored in Firestore

### ✅ Donor Management
- Add/Edit/Delete donors
- Search and filter donors
- Track donor eligibility
- Multiple source types (Individual, Hospital, Blood Bank, Organization)
- Real-time updates

### ✅ Blood Request System
- Create blood requests with urgency levels
- Track request status (Pending/Fulfilled/Cancelled)
- Filter requests by blood type, urgency, status
- View request details
- Fulfill requests

### ✅ Blood Inventory
- Real-time blood inventory display
- Stock level indicators (Critical/Low/Normal)
- Blood type compatibility checker
- Visual inventory cards

### ✅ Dashboard & Analytics
- Statistics overview
- Blood compatibility matrix
- Activity feed
- Alerts and notifications
- Donation camps tracking

## Firebase Setup Checklist

### 1. Enable Firebase Services

#### Authentication
```
Firebase Console > Authentication > Sign-in method
✅ Enable Email/Password
✅ Add authorized domains: localhost, your-domain.com
```

#### Firestore Database
```
Firebase Console > Firestore Database
✅ Create database (production mode)
✅ Create collections:
   - users
   - donors
   - requests
   - inventory
   - activity
```

#### Security Rules
Copy the rules from `firestore.rules` to Firebase Console > Firestore > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /donors/{donorId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null;
    }
    
    match /requests/{requestId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null;
    }
    
    match /inventory/{bloodType} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /activity/{activityId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
  }
}
```

### 2. Create Firestore Indexes

Some queries require indexes. Create them in Firebase Console > Firestore > Indexes:

```
Collection: requests
Fields: createdAt (Descending)
```

Or wait for Firebase to prompt you with the index creation link when you first run queries.

### 3. Service Account Setup

For backend API (optional):
1. Download service account JSON from Firebase Console
2. Save as `firebase-service-account.json` in project root
3. Never commit this file to Git

## Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Verify `.env` file has correct Firebase credentials:
```
PORT=3000
FIREBASE_API_KEY=AIzaSyA1XsqAgQqoLbxRIHoa8pl-oGGY6Ws331s
FIREBASE_AUTH_DOMAIN=blood-1f0c6.firebaseapp.com
FIREBASE_PROJECT_ID=blood-1f0c6
FIREBASE_STORAGE_BUCKET=blood-1f0c6.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=578659546174
FIREBASE_APP_ID=1:578659546174:web:8940c5277d3d4a50428d6f
FIREBASE_MEASUREMENT_ID=G-8SF0CSEB24
```

### 3. Start Development Server
```bash
npm run dev
```

Server runs on `http://localhost:3000`

## Production Deployment

### Option 1: Firebase Hosting (Recommended)

#### Install Firebase CLI
```bash
npm install -g firebase-tools
```

#### Login to Firebase
```bash
firebase login
```

#### Initialize Firebase Hosting
```bash
firebase init hosting
```

Select:
- Use existing project: `blood-1f0c6`
- Public directory: `frontend`
- Configure as single-page app: `No`
- Set up automatic builds: `No`

#### Deploy
```bash
firebase deploy --only hosting
```

Your site will be live at: `https://blood-1f0c6.web.app`

### Option 2: Netlify

1. Create `netlify.toml`:
```toml
[build]
  publish = "frontend"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

2. Connect GitHub repo to Netlify
3. Deploy automatically on push

### Option 3: Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel --prod
```

### Option 4: Traditional Hosting (Apache/Nginx)

1. Build/copy frontend files to server
2. Configure web server to serve static files
3. Ensure HTTPS is enabled
4. Add domain to Firebase authorized domains

## Post-Deployment Checklist

### Security
- [ ] Update Firestore security rules
- [ ] Enable Firebase App Check (optional)
- [ ] Set up CORS properly
- [ ] Use HTTPS only
- [ ] Add your domain to Firebase authorized domains

### Testing
- [ ] Test user registration
- [ ] Test login/logout
- [ ] Test donor CRUD operations
- [ ] Test blood request creation
- [ ] Test all filters and search
- [ ] Test on mobile devices
- [ ] Test on different browsers

### Monitoring
- [ ] Set up Firebase Analytics
- [ ] Monitor Firestore usage
- [ ] Check authentication logs
- [ ] Set up error tracking (Sentry, etc.)

### Optimization
- [ ] Enable Firebase Performance Monitoring
- [ ] Optimize images
- [ ] Minify CSS/JS (if needed)
- [ ] Enable caching
- [ ] Set up CDN (if needed)

## Environment Variables for Production

Update Firebase authorized domains:
```
Firebase Console > Authentication > Settings > Authorized domains
Add: your-production-domain.com
```

## Backup Strategy

### Firestore Backup
```bash
# Export Firestore data
gcloud firestore export gs://[BUCKET_NAME]

# Schedule automatic backups in Firebase Console
```

### User Data
- Regular exports of user data
- Backup authentication users
- Document backup procedures

## Monitoring & Maintenance

### Firebase Console Monitoring
- Authentication: Monitor sign-ups, logins
- Firestore: Check read/write operations
- Performance: Monitor page load times
- Crashlytics: Track errors

### Regular Tasks
- Review security rules monthly
- Check for Firebase SDK updates
- Monitor storage usage
- Review and optimize queries
- Check for unused data

## Scaling Considerations

### Firestore Limits
- Free tier: 50K reads, 20K writes per day
- Upgrade to Blaze plan for production
- Implement pagination for large datasets
- Use Firestore indexes for complex queries

### Performance
- Implement lazy loading
- Use Firestore real-time listeners sparingly
- Cache frequently accessed data
- Optimize images and assets

## Support & Resources

- Firebase Documentation: https://firebase.google.com/docs
- Firestore Best Practices: https://firebase.google.com/docs/firestore/best-practices
- Firebase Status: https://status.firebase.google.com/

## Troubleshooting

### Common Issues

**"Permission denied" errors**
- Check Firestore security rules
- Verify user is authenticated
- Check user has correct permissions

**"Index required" errors**
- Click the link in error message to create index
- Or manually create in Firebase Console

**Authentication not working**
- Check authorized domains in Firebase Console
- Verify API keys are correct
- Check browser console for errors

**Data not loading**
- Check Firestore collections exist
- Verify collection names match code
- Check network tab for failed requests

## Next Steps

1. Add email verification
2. Implement password reset
3. Add push notifications
4. Create admin panel
5. Add reporting features
6. Implement SMS notifications
7. Add multi-language support
8. Create mobile app (React Native/Flutter)

Your blood donation system is production-ready! 🎉
