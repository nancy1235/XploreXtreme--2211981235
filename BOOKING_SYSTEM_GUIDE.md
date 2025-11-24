# Booking System - How It Works

## Overview
The booking system connects users to activities through a complete flow from browsing to confirmed bookings.

## Flow Diagram

```
User Journey:
1. Browse Activities (index.html / offer.html)
   ↓
2. Click "Book Now" or "View Details"
   ↓
3. Check Login Status
   ├─ Not Logged In → Redirect to login-signup.html
   │                   ↓
   │                   Login/Signup
   │                   ↓
   │                   Return to activity page
   │
   └─ Logged In → Continue to single-activity-page.html?id=X
                  ↓
4. Fill Booking Form
   - Select date & time
   - Enter personal details
   - Number of participants
   - Special requests
   ↓
5. Submit Booking
   ↓
6. Backend Creates Booking
   - Validates activity exists
   - Checks activity is active
   - Calculates total price
   - Saves to database
   ↓
7. Success! → Redirect to my-bookings.html
```

## Files Involved

### Backend
- **Controller**: `backend/src/bookings/bookings.controller.ts`
  - Handles HTTP requests (POST, GET, PATCH, DELETE)
  - Requires JWT authentication
  
- **Service**: `backend/src/bookings/bookings.service.ts`
  - Business logic for bookings
  - Validates activities
  - Calculates pricing
  
- **DTOs**: `backend/src/bookings/dto/booking.dto.ts`
  - Data validation schemas

### Frontend
- **Pages**:
  - `index.html` - Homepage with hero "Book Now" buttons
  - `offer.html` - Activities listing with "Book Now" on each card
  - `single-activity-page.html` - Detailed activity page with booking form
  - `my-bookings.html` - User's booking history
  - `login-signup.html` - Authentication

- **JavaScript**:
  - `js/api.js` - API calls wrapper (bookingsAPI.create, etc.)
  - `js/booking.js` - Booking form handler (NEW)
  - `js/activities.js` - Activities listing

## Key Features

### 1. Authentication Check
```javascript
if (!authAPI.isAuthenticated()) {
  // Save where user wanted to go
  localStorage.setItem('redirectAfterLogin', 'single-activity-page.html?id=5');
  // Redirect to login
  window.location.href = 'login-signup.html';
}
```

### 2. Smart Redirect After Login
After successful login, user is automatically redirected to:
- The activity page they wanted to book (if came from "Book Now")
- Their dashboard (if direct login)

### 3. Price Calculation
- Frontend: Shows total = activity.price × participants
- Backend: Validates and recalculates on server for security

### 4. Form Validation
- Required fields: Name, Email, Phone, Date, Time, Participants
- Terms & conditions checkbox
- Date must be today or future

## API Endpoints

### Create Booking
```
POST /bookings
Authorization: Bearer {token}

Body:
{
  "activityId": 5,
  "bookingDate": "2025-12-25T08:00:00Z",
  "participants": 2
}

Response:
{
  "id": 123,
  "userId": 10,
  "activityId": 5,
  "bookingDate": "2025-12-25T08:00:00Z",
  "participants": 2,
  "totalAmount": 17000,
  "status": "PENDING",
  "activity": {...},
  "user": {...}
}
```

### Get User Bookings
```
GET /bookings
Authorization: Bearer {token}

Response: [array of bookings]
```

### Update Booking
```
PATCH /bookings/:id
Authorization: Bearer {token}

Body:
{
  "participants": 3,
  "bookingDate": "2025-12-26T13:00:00Z"
}
```

### Cancel Booking
```
DELETE /bookings/:id
Authorization: Bearer {token}
```

## Testing the Flow

### 1. Start Backend
```bash
cd backend
npm install
npm run start:dev
```
Backend runs on http://localhost:3000

### 2. Open Frontend
Open `index.html` in browser (or use Live Server)

### 3. Test Booking Flow
1. Click "Book Now" on hero carousel → Redirects to login (if not logged in)
2. Login with credentials
3. Automatically redirected back to offers page
4. Click "View Details" on any activity
5. Fill out booking form
6. Submit → Creates booking in database
7. Redirected to "My Bookings" page

### 4. Verify in Backend
- Check Swagger: http://localhost:3000/api
- Use "GET /bookings" to see your bookings
- Use Prisma Studio: `npx prisma studio` (in backend folder)

## Common Issues & Solutions

### Issue: "Activity not found"
**Solution**: Make sure activities exist in database. Use admin dashboard to create activities or seed the database.

### Issue: "Please login to book"
**Solution**: User must be authenticated. Token stored in localStorage.

### Issue: Booking succeeds but shows wrong price
**Solution**: Backend recalculates price server-side. Frontend display is just preview.

### Issue: Can't see my bookings
**Solution**: 
- Check you're logged in
- Go to my-bookings.html
- Bookings are filtered by userId automatically

## Database Schema

```prisma
model Booking {
  id          Int           @id @default(autoincrement())
  userId      Int
  activityId  Int
  bookingDate DateTime
  participants Int
  totalAmount Decimal       @db.Decimal(10, 2)
  status      BookingStatus @default(PENDING)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  user     User     @relation(fields: [userId], references: [id])
  activity Activity @relation(fields: [activityId], references: [id])
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}
```

## Next Steps (Optional Enhancements)

1. **Email Notifications**: Send confirmation email after booking
2. **Payment Integration**: Add payment gateway (Razorpay/Stripe)
3. **Booking Status Updates**: Admin can confirm/cancel bookings
4. **Calendar Integration**: Show available dates only
5. **Real-time Availability**: Check slot availability before booking
6. **Booking Limits**: Maximum participants per activity
7. **Discount Codes**: Apply promo codes
8. **Review System**: Link bookings to testimonials

## Support

For issues or questions:
- Check backend logs: `npm run start:dev` (shows all API calls)
- Check browser console: F12 → Console tab
- Check Network tab: F12 → Network (see API requests/responses)
