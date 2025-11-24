# Testimonials System - Complete Guide

## System Overview

Your testimonials system is now **fully dynamic** with both frontend and admin panel integration:

### ✅ What's Working

1. **Frontend Testimonials Page** (`testimonial.html`)
   - Fetches testimonials dynamically from API
   - Shows only APPROVED testimonials
   - Displays user info, ratings, and activity details
   - Fully responsive design

2. **Admin Dashboard Integration**
   - View all testimonials (approved + pending)
   - Approve pending testimonials with one click
   - Delete testimonials
   - Real-time statistics (pending count shown on dashboard)

3. **Backend API** (Already implemented)
   - GET `/api/testimonials` - Get all (with optional approval filter)
   - GET `/api/testimonials/:id` - Get specific testimonial
   - POST `/api/testimonials` - Create (requires completed booking)
   - PATCH `/api/testimonials/:id/approve` - Approve (admin only)
   - DELETE `/api/testimonials/:id` - Delete

---

## How to Add Testimonials to Your Database

### Method 1: Using SQL (Fastest - Recommended)

1. Make sure backend is running and database is set up

2. Open PowerShell in the project backend directory:
   ```powershell
   cd backend
   ```

3. Run the seed script:
   ```powershell
   # Connect to your database and run
   psql -U postgres -d your_database_name -f prisma/seed-testimonials-simple.sql
   ```
   
   Replace `your_database_name` with your actual database name (probably `xplorextreme` or similar)

**OR** copy-paste this SQL directly into your PostgreSQL client:

```sql
DO $$
DECLARE
    user_id_val INT;
    activity_id_val INT;
BEGIN
    SELECT id INTO user_id_val FROM users ORDER BY id LIMIT 1;
    SELECT id INTO activity_id_val FROM activities ORDER BY id LIMIT 1;
    
    IF user_id_val IS NOT NULL AND activity_id_val IS NOT NULL THEN
        INSERT INTO testimonials (user_id, activity_id, rating, comment, is_approved, created_at, updated_at) VALUES
        (user_id_val, activity_id_val, 5, 'Amazing adventure! Professional guides and well-organized.', true, NOW() - INTERVAL '15 days', NOW()),
        (user_id_val, activity_id_val, 4, 'Had a wonderful time! Would definitely do it again.', true, NOW() - INTERVAL '10 days', NOW()),
        (user_id_val, activity_id_val, 5, 'Absolutely breathtaking! Highlight of my trip.', true, NOW() - INTERVAL '7 days', NOW()),
        (user_id_val, activity_id_val, 4, 'Great adventure! Perfect for thrill-seekers.', false, NOW() - INTERVAL '3 days', NOW()),
        (user_id_val, activity_id_val, 3, 'Good experience overall. Views were spectacular!', false, NOW() - INTERVAL '1 day', NOW());
    END IF;
END $$;
```

### Method 2: Using Prisma Studio (Visual Interface)

1. Open Prisma Studio:
   ```powershell
   cd backend
   npx prisma studio
   ```

2. Click on "Testimonial" model

3. Click "Add record" button

4. Fill in fields:
   - **userId**: Select an existing user from dropdown
   - **activityId**: Select an existing activity from dropdown
   - **rating**: Enter 1-5
   - **comment**: Your testimonial text
   - **isApproved**: Check for approved, uncheck for pending

5. Click "Save 1 change"

6. Repeat for more testimonials

### Method 3: Through the Application (Real-world flow)

1. **User creates booking** → Books an activity
2. **Admin confirms booking** → Admin dashboard → Bookings → Change status to "COMPLETED"
3. **User submits testimonial** → User's booking page shows option to leave review
4. **Admin approves** → Admin dashboard → Testimonials → Click "Approve"
5. **Shows on public page** → Testimonial appears on `testimonial.html`

---

## Testing the System

### 1. Test Frontend (Public Page)

Visit: `http://localhost:5500/testimonial.html` (or your frontend URL)

**Expected:**
- ✅ Page loads with loading spinner initially
- ✅ Approved testimonials display in cards
- ✅ Shows user names, ratings (stars), comments, activity titles
- ✅ If no approved testimonials: Shows "No testimonials available yet"

### 2. Test Admin Dashboard

1. Login as admin
2. Click "Testimonials" in sidebar

**Expected:**
- ✅ See ALL testimonials (both approved and pending)
- ✅ Pending testimonials show yellow "Pending" badge
- ✅ Approved testimonials show green "Approved" badge
- ✅ "Approve" button visible only for pending testimonials
- ✅ "Delete" button (trash icon) visible for all
- ✅ Clicking "Approve" → Testimonial becomes approved
- ✅ Dashboard stat card shows count of pending testimonials

### 3. Test API Endpoints (Using browser or Postman)

**Get approved testimonials:**
```
GET http://localhost:3000/api/testimonials?isApproved=true
```

**Get all testimonials (admin only - requires auth token):**
```
GET http://localhost:3000/api/testimonials
Headers: Authorization: Bearer <your_token>
```

**Approve testimonial (admin only):**
```
PATCH http://localhost:3000/api/testimonials/1/approve
Headers: Authorization: Bearer <admin_token>
```

---

## Troubleshooting

### Problem: "No testimonials available" on frontend

**Solutions:**
1. Check if testimonials exist in database: `SELECT * FROM testimonials WHERE is_approved = true;`
2. Ensure at least some testimonials have `is_approved = true`
3. Check browser console for API errors
4. Verify backend is running: `http://localhost:3000/api/testimonials?isApproved=true`

### Problem: Admin panel shows empty table

**Solutions:**
1. Check if testimonials exist: `SELECT * FROM testimonials;`
2. Ensure you're logged in as ADMIN role
3. Check browser console for errors
4. Verify API endpoint works: `http://localhost:3000/api/testimonials`

### Problem: Can't approve testimonials

**Solutions:**
1. Verify you're logged in as admin (role = 'ADMIN')
2. Check if RolesGuard is properly configured on backend
3. Look at browser console and network tab for errors
4. Ensure JWT token is valid and not expired

### Problem: Users can't create testimonials

**Solutions:**
1. User must have a COMPLETED booking for the activity
2. Check bookings table: `SELECT * FROM bookings WHERE user_id = ? AND status = 'COMPLETED';`
3. Admin needs to mark booking as COMPLETED first
4. User must be authenticated

---

## File Locations

**Frontend:**
- `frontend/testimonial.html` - Public testimonials page
- `frontend/js/testimonials.js` - Testimonials page logic
- `frontend/admin-dashboard.html` - Admin panel
- `frontend/js/admin-dashboard.js` - Admin logic (has testimonial functions)
- `frontend/js/api.js` - API wrapper (includes testimonialsAPI)

**Backend:**
- `backend/src/testimonials/testimonials.controller.ts` - API endpoints
- `backend/src/testimonials/testimonials.service.ts` - Business logic
- `backend/src/testimonials/dto/testimonial.dto.ts` - Data validation
- `backend/prisma/schema.prisma` - Database model
- `backend/prisma/seed-testimonials-simple.sql` - Seed script

---

## Quick Start Checklist

- [ ] Backend is running (`npm run start:dev` in backend folder)
- [ ] Database has at least 1 user
- [ ] Database has at least 1 activity
- [ ] Run seed script to insert testimonials
- [ ] Verify testimonials in database: `SELECT * FROM testimonials;`
- [ ] Visit testimonials page: Should show approved ones
- [ ] Login as admin
- [ ] Go to Testimonials section in admin dashboard
- [ ] Approve any pending testimonials
- [ ] Refresh public testimonials page - newly approved should appear

---

## Summary

Your testimonials system is **fully functional** with:
- ✅ Dynamic loading from database
- ✅ Admin approval workflow
- ✅ Frontend display of approved testimonials  
- ✅ Backend API with proper authentication
- ✅ Database relationships (user, activity, testimonial)

The only thing needed is **actual data in the database**. Use the SQL seed script provided above to quickly populate test data!
