# How to Seed Testimonials Data

## Option 1: Using Prisma Studio (Easiest)

1. Navigate to backend directory:
   ```powershell
   cd backend
   ```

2. Open Prisma Studio:
   ```powershell
   npx prisma studio
   ```

3. In Prisma Studio:
   - Click on "Testimonial" model
   - Click "Add record"
   - Fill in the fields:
     - userId: (select an existing user ID)
     - activityId: (select an existing activity ID)
     - rating: (1-5)
     - comment: "Your testimonial text here"
     - isApproved: false (admins will approve via dashboard)
   - Click "Save"
   - Repeat for multiple testimonials

## Option 2: Using SQL (Faster for bulk insert)

1. Connect to your PostgreSQL database

2. Run the SQL file:
   ```powershell
   # From backend directory
   # Replace with your actual database connection details
   psql -U postgres -d xplorextreme -f prisma/seed-testimonials.sql
   ```

   Or manually run these SQL commands:

   ```sql
   -- Make sure you have users and activities first!
   -- Check existing IDs:
   SELECT id, name FROM users;
   SELECT id, title FROM activities;

   -- Then insert testimonials (adjust user_id and activity_id based on your data)
   INSERT INTO testimonials (user_id, activity_id, rating, comment, is_approved, created_at, updated_at) VALUES
   (1, 1, 5, 'Amazing paragliding experience! The views were breathtaking.', true, NOW(), NOW()),
   (2, 2, 4, 'Great scuba diving adventure. Instructors were professional.', true, NOW(), NOW()),
   (1, 3, 5, 'Best hiking trip ever! Highly recommended.', false, NOW(), NOW()),
   (2, 1, 4, 'Paragliding was thrilling but a bit scary at first.', false, NOW(), NOW());
   ```

## Option 3: Using the Frontend (Requires logged-in user with completed booking)

1. Login as a regular user (not admin)
2. Complete a booking for an activity
3. Admin changes booking status to "COMPLETED" in admin dashboard
4. User can then submit a testimonial from their bookings page
5. Admin approves testimonial from admin dashboard

## Verify Testimonials are Working

1. **Admin Dashboard:**
   - Login as admin
   - Go to "Testimonials" section
   - You should see all testimonials (approved and pending)
   - Approve any pending testimonials

2. **Testimonials Page:**
   - Visit `/testimonial.html`
   - You should see only APPROVED testimonials
   - They should be dynamically loaded from the API

## Troubleshooting

If testimonials don't show:

1. Check browser console for errors
2. Verify backend is running: `npm run start:dev`
3. Check API endpoint manually: `http://localhost:3000/api/testimonials?isApproved=true`
4. Ensure database has testimonials with `is_approved = true`
5. Check that users and activities exist for the testimonials
