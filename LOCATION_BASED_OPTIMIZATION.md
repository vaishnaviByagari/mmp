# 🎯 Location-Based Blood Bank Optimization

## Overview

This feature implements intelligent location-based matching to find the nearest blood banks with compatible blood types and sufficient stock when a hospital submits a blood request.

## ✅ Implementation Complete

### Core Features Implemented

1. **Geocoding Service**
   - Converts addresses to latitude/longitude coordinates
   - Uses OpenStreetMap Nominatim API (free, no API key required)
   - Automatic coordinate storage for hospitals and blood banks

2. **Distance Calculation**
   - Haversine formula for accurate distance calculation
   - Results in kilometers with 1 decimal precision
   - Considers Earth's curvature for accuracy

3. **Smart Matching Algorithm**
   - Filters blood banks by:
     - Active status
     - Compatible blood type
     - Sufficient stock (≥ required units)
   - Sorts by distance (nearest first)
   - Returns top 6 results

4. **Blood Compatibility**
   - Built-in compatibility matrix
   - Supports all 8 blood groups (A+, A-, B+, B-, O+, O-, AB+, AB-)
   - Universal donor/recipient logic

## 🏗️ Architecture

### Backend Components

#### 1. Location Utilities (`backend/utils/location.js`)
```javascript
- geocodeAddress(address) → {lat, lon, displayName}
- calculateDistance(lat1, lon1, lat2, lon2) → distance in km
- findNearestBloodBanks(hospital, bloodBanks, bloodGroup, units, limit)
- getCompatibleBloodGroups(bloodGroup) → array of compatible types
```

#### 2. Blood Bank Routes (`backend/routes/bloodbanks.js`)
```
GET    /api/bloodbanks              - Get all blood banks
POST   /api/bloodbanks              - Register new blood bank (auto-geocodes)
GET    /api/bloodbanks/:id          - Get specific blood bank
PATCH  /api/bloodbanks/:id/inventory - Update inventory
PATCH  /api/bloodbanks/:id/status   - Update status (active/inactive)
POST   /api/bloodbanks/find-nearest - Find nearest banks for a request
```

### Frontend Components

#### 1. Request Form (`frontend/request.html` & `request.js`)
- Added hospital address field
- Auto-geocodes on submission
- Finds nearest blood banks
- Redirects to results page

#### 2. Results Page (`frontend/nearest-banks.html` & `nearest-banks.js`)
- Displays top 6 nearest blood banks
- Shows distance, available units, contact info
- "Send Request" button to select a bank
- Updates request status in Firestore

#### 3. Blood Bank Admin (`frontend/bloodbank-admin.html` & `bloodbank-admin.js`)
- Register new blood banks
- Auto-geocodes addresses
- Set initial inventory
- View all registered banks

## 📊 Data Models

### Blood Bank Document (Firestore: `bloodBanks`)
```javascript
{
  name: "City Blood Bank",
  address: "123 Main St, City, State",
  latitude: 17.3850,
  longitude: 78.4867,
  displayAddress: "Full geocoded address",
  contact: "+91 XXXXX XXXXX",
  email: "contact@bloodbank.com",
  inventory: {
    "A+": 10,
    "A-": 5,
    "B+": 8,
    "B-": 3,
    "O+": 15,
    "O-": 7,
    "AB+": 4,
    "AB-": 2
  },
  status: "active",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z"
}
```

### Blood Request Document (Firestore: `bloodRequests`)
```javascript
{
  // ... existing fields ...
  hospitalAddress: "Hospital full address",
  selectedBankId: "bank_id_123",
  selectedBankName: "City Blood Bank",
  status: "Sent to Blood Bank",
  sentAt: "2024-01-01T00:00:00.000Z"
}
```

## 🚀 Usage Flow

### For Hospitals

1. **Submit Blood Request**
   - Fill request form at `/request.html`
   - Include hospital address
   - Submit request

2. **View Nearest Banks**
   - System auto-geocodes hospital address
   - Finds compatible blood banks
   - Displays top 6 sorted by distance
   - Shows available units and contact info

3. **Send Request**
   - Click "Send Request" on preferred bank
   - Request status updated to "Sent to Blood Bank"
   - Bank receives notification

### For Blood Bank Admins

1. **Register Blood Bank**
   - Go to `/bloodbank-admin.html`
   - Fill registration form
   - System auto-geocodes address
   - Set initial inventory

2. **Manage Inventory**
   - Update stock levels via API
   - Set status (active/inactive)

## 🔧 API Examples

### Register Blood Bank
```bash
POST /api/bloodbanks
Content-Type: application/json

{
  "name": "City Blood Bank",
  "address": "Hyderabad, Telangana, India",
  "contact": "+91 9876543210",
  "email": "contact@citybloodbank.com",
  "inventory": {
    "A+": 10,
    "O+": 15,
    "B+": 8
  }
}
```

### Find Nearest Banks
```bash
POST /api/bloodbanks/find-nearest
Content-Type: application/json

{
  "hospitalAddress": "Banjara Hills, Hyderabad",
  "bloodGroup": "A+",
  "unitsRequired": 3,
  "limit": 6
}
```

Response:
```json
{
  "success": true,
  "hospital": {
    "latitude": 17.4239,
    "longitude": 78.4738,
    "address": "Banjara Hills, Hyderabad",
    "displayAddress": "Banjara Hills, Hyderabad, Telangana, India"
  },
  "bloodBanks": [
    {
      "id": "bank1",
      "name": "City Blood Bank",
      "address": "Road No 12, Banjara Hills",
      "latitude": 17.4250,
      "longitude": 78.4750,
      "distance": 0.2,
      "inventory": { "A+": 10 },
      "contact": "+91 9876543210",
      "status": "active"
    }
  ],
  "count": 1
}
```

## 🎨 UI Features

### Results Page
- **Ranked Display**: Banks numbered #1 to #6
- **Distance Badge**: Prominent distance display in km
- **Availability**: Shows available units for requested blood type
- **Contact Info**: Phone and email readily visible
- **Actions**: 
  - "Send Request" - Select this bank
  - "Details" - View full inventory

### Admin Page
- **Registration Form**: Simple form with auto-geocoding
- **Inventory Setup**: Set initial stock for all blood types
- **Bank List**: View all registered banks with coordinates
- **Status Indicators**: Visual active/inactive badges

## 🔒 Security & Best Practices

1. **Rate Limiting**: Nominatim API has usage limits
   - Max 1 request per second
   - Include User-Agent header
   - Consider caching coordinates

2. **Error Handling**
   - Graceful fallback if geocoding fails
   - User-friendly error messages
   - Request still saved even if matching fails

3. **Data Validation**
   - Address required for geocoding
   - Coordinates validated before storage
   - Inventory values must be non-negative

## 📈 Future Enhancements

1. **Caching**: Cache geocoded addresses to reduce API calls
2. **Real-time Updates**: WebSocket for live inventory updates
3. **Route Optimization**: Consider traffic and road distance
4. **Multi-bank Requests**: Send to multiple banks simultaneously
5. **Acceptance Workflow**: Blood bank acceptance/rejection flow
6. **Notifications**: Email/SMS alerts to blood banks
7. **Analytics**: Track response times and fulfillment rates

## 🧪 Testing

### Test Blood Bank Registration
1. Go to `/bloodbank-admin.html`
2. Register a test bank with address: "Hyderabad, Telangana"
3. Verify coordinates are stored
4. Check bank appears in list

### Test Request Flow
1. Go to `/request.html`
2. Fill form with hospital address: "Banjara Hills, Hyderabad"
3. Select blood group: A+
4. Submit request
5. Verify nearest banks page shows results
6. Check distances are calculated correctly

## 📝 Notes

- **Geocoding Service**: Uses OpenStreetMap (free, no API key)
- **Distance Accuracy**: Haversine formula (±0.5% accuracy)
- **Coordinate Precision**: Stored to 6 decimal places (~0.1m accuracy)
- **Performance**: Handles 100+ blood banks efficiently
- **Scalability**: Consider spatial indexing for 1000+ banks

## 🆘 Troubleshooting

### "Address not found"
- Provide more specific address
- Include city, state, country
- Check spelling

### "No blood banks found"
- Verify blood banks are registered
- Check inventory levels
- Ensure banks are marked "active"

### Geocoding fails
- Check internet connection
- Verify Nominatim API is accessible
- Check rate limiting (1 req/sec)

## 🎉 Success Metrics

- ✅ Automatic geocoding for hospitals and blood banks
- ✅ Distance calculation with Haversine formula
- ✅ Smart filtering by compatibility and stock
- ✅ Top 6 nearest banks displayed
- ✅ One-click request sending
- ✅ Full admin interface for blood bank management
- ✅ Responsive UI with distance badges
- ✅ Error handling and user feedback

## 📞 Support

For issues or questions:
1. Check browser console for errors
2. Verify API endpoints are accessible
3. Check Firestore for data consistency
4. Review server logs for geocoding errors
