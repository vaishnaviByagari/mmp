# Life-Saving Optimizer - Blood Donation System

A smart healthcare support system that optimizes blood group matching and allocation during emergencies.

## Project Structure

```
blood-donation-system/
├── backend/
│   ├── config/
│   │   └── firebase.js          # Firebase Admin SDK configuration
│   └── routes/
│       ├── auth.js              # Authentication routes
│       ├── donors.js            # Donor management routes
│       ├── inventory.js         # Blood inventory routes
│       └── requests.js          # Blood request routes
├── frontend/
│   ├── js/
│   │   └── firebase-client.js   # Firebase client SDK
│   ├── index.html               # Landing page
│   ├── login.html               # Login page
│   ├── signup.html              # Signup page
│   ├── donor_page.html          # Donor dashboard
│   ├── app.js                   # Main app logic
│   └── styles.css               # Styles
├── .env                         # Environment variables
├── .gitignore
├── package.json
├── server.js                    # Express server
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

#### For Client-Side (Already Configured):
The Firebase client configuration is already set up in `frontend/js/firebase-client.js`.

#### For Server-Side (Admin SDK):
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `blood-1f0c6`
3. Go to Project Settings > Service Accounts
4. Click "Generate New Private Key"
5. Save the JSON file as `firebase-service-account.json` in the root directory
6. Uncomment the Admin SDK initialization in `backend/config/firebase.js`

### 3. Enable Firebase Services

In Firebase Console:
- **Authentication**: Enable Email/Password authentication
- **Firestore Database**: Create a database in production mode
- **Storage**: Enable if you need file uploads

### 4. Firestore Collections

Create these collections in Firestore:
- `users` - User profiles
- `donors` - Donor information
- `requests` - Blood requests
- `inventory` - Blood inventory by type

### 5. Run the Application

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Donors
- `GET /api/donors` - Get all donors
- `POST /api/donors` - Register new donor
- `PUT /api/donors/:id` - Update donor
- `DELETE /api/donors/:id` - Delete donor

### Blood Requests
- `GET /api/requests` - Get all requests
- `POST /api/requests` - Create new request
- `PATCH /api/requests/:id` - Update request status

### Inventory
- `GET /api/inventory` - Get blood inventory
- `PUT /api/inventory/:bloodType` - Update inventory

## Environment Variables

The `.env` file contains:
```
PORT=3000
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## Features

- User authentication (donors, hospitals, blood banks, admins)
- Blood group compatibility checking
- Real-time inventory management
- Emergency prioritization
- Donor eligibility tracking
- Blood donation camps management
- Analytics dashboard

## Security Notes

- Never commit `.env` or `firebase-service-account.json` to version control
- Set up Firestore security rules in Firebase Console
- Use HTTPS in production
- Implement proper authentication middleware

## Next Steps

1. Set up Firestore security rules
2. Add authentication middleware to protected routes
3. Implement real-time updates using Firestore listeners
4. Add email notifications
5. Deploy to production (Firebase Hosting, Heroku, etc.)
