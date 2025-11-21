# API Integration Summary

## ✅ Complete API Integration

All frontend pages are now connected to the backend APIs using Axios.

### Files Created:

1. **js/api.js** - Core API client with:
   - Axios instance with base URL configuration
   - Request interceptor (adds JWT token)
   - Response interceptor (handles 401 errors)
   - Auth APIs (login, register, profile, logout)
   - Activities APIs (CRUD operations with filters)
   - Bookings APIs (create, list, update, delete)
   - Testimonials APIs (create, approve, list by activity)
   - UI helper functions (formatting, error handling, auth UI updates)

2. **js/activities.js** - Activities listing page:
   - Loads all active activities from backend
   - Category filtering (ADVENTURE, WATER_SPORTS, OUTDOOR, EXTREME)
   - Search functionality by title/description/location
   - Dynamic card rendering with activity details
   - Redirects to activity details page

3. **js/activity-details.js** - Single activity page:
   - Loads activity by ID from URL parameter
   - Displays full activity details and price
   - Shows approved testimonials for the activity
   - Booking form with participant count and date selection
   - Auto-calculates total price
   - Creates booking (requires authentication)

4. **js/my-bookings.js** - User bookings management:
   - Lists all user bookings (or all for admin)
   - Shows booking status with color-coded badges
   - Cancel booking functionality
   - Write review for completed bookings
   - Review modal with rating (1-5 stars) and comment

5. **js/testimonials.js** - Public testimonials page:
   - Loads all approved testimonials
   - Displays with user info and ratings
   - Filter by rating option
   - Shows associated activity names

6. **my-bookings.html** - New page for managing bookings

### Updated Pages:

1. **index.html** - Added Axios and api.js
2. **offer.html** - Added API integration for activities listing
3. **testimonial.html** - Added API integration for testimonials display

### Features Implemented:

#### Authentication
- ✅ Login/Register integration (already done in login-signup.html)
- ✅ JWT token storage in localStorage
- ✅ Auto-redirect to login on 401 errors
- ✅ Dynamic auth UI (shows user name or login buttons)

#### Activities
- ✅ Browse all activities
- ✅ Filter by category
- ✅ Search by keyword
- ✅ View activity details with testimonials
- ✅ Real-time data from backend

#### Bookings
- ✅ Create new booking (requires login)
- ✅ View user's bookings
- ✅ Cancel pending bookings
- ✅ Status tracking (PENDING, CONFIRMED, COMPLETED, CANCELLED)
- ✅ Total price calculation

#### Testimonials
- ✅ View approved testimonials
- ✅ Write review after completing activity
- ✅ 5-star rating system
- ✅ Review approval workflow (admin approves in backend)

### Usage:

1. **Start Backend**: 
   ```bash
   cd backend
   npm run start:dev
   ```
   Backend runs on http://localhost:3000

2. **Open Frontend**: Open any HTML file with Live Server or browser

3. **Test Flow**:
   - Register/Login user
   - Browse activities on offer.html
   - Click "View Details" on an activity
   - Book an activity (select date and participants)
   - View bookings on my-bookings.html
   - Write review after completing activity
   - View testimonials on testimonial.html

### API Endpoints Used:

**Auth:**
- POST /auth/register
- POST /auth/login
- GET /auth/profile

**Activities:**
- GET /activities (with filters: category, isActive)
- GET /activities/:id

**Bookings:**
- GET /bookings (user's own or all for admin)
- POST /bookings
- PATCH /bookings/:id
- DELETE /bookings/:id

**Testimonials:**
- GET /testimonials (with filter: isApproved)
- GET /testimonials/activity/:activityId
- POST /testimonials
- PATCH /testimonials/:id/approve

All APIs require JWT token (except public endpoints like GET activities/testimonials).
