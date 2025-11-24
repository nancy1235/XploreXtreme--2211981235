-- Quick Testimonials Seed Script for XploreXtreme
-- This will work with whatever users and activities you have

DO $$
DECLARE
    user_id_val INT;
    activity_id_val INT;
BEGIN
    -- Get first available user and activity
    SELECT id INTO user_id_val FROM users ORDER BY id LIMIT 1;
    SELECT id INTO activity_id_val FROM activities ORDER BY id LIMIT 1;
    
    -- Check if we have both user and activity
    IF user_id_val IS NULL THEN
        RAISE EXCEPTION 'No users found. Please create at least one user first.';
    END IF;
    
    IF activity_id_val IS NULL THEN
        RAISE EXCEPTION 'No activities found. Please create at least one activity first.';
    END IF;
    
    -- Insert sample testimonials
    RAISE NOTICE 'Inserting testimonials for user % and activity %', user_id_val, activity_id_val;
    
    INSERT INTO testimonials (user_id, activity_id, rating, comment, is_approved, created_at, updated_at) VALUES
    (user_id_val, activity_id_val, 5, 'Amazing adventure experience! The guides were professional and everything was well-organized. Highly recommended for anyone seeking thrills!', true, NOW() - INTERVAL '15 days', NOW()),
    (user_id_val, activity_id_val, 4, 'Had a wonderful time! The activity was exciting and the safety measures were top-notch. Would definitely do it again.', true, NOW() - INTERVAL '10 days', NOW()),
    (user_id_val, activity_id_val, 5, 'Absolutely breathtaking experience! This was the highlight of my trip. Everything exceeded my expectations.', true, NOW() - INTERVAL '7 days', NOW()),
    (user_id_val, activity_id_val, 4, 'Great adventure! Perfect for thrill-seekers. The equipment was excellent and the instructors were very helpful.', false, NOW() - INTERVAL '3 days', NOW()),
    (user_id_val, activity_id_val, 3, 'Good experience overall. A few minor issues but still enjoyable. The views were spectacular!', false, NOW() - INTERVAL '1 day', NOW());
    
    RAISE NOTICE 'Successfully inserted 5 testimonials (3 approved, 2 pending)';
END $$;

-- Verify the insertion
SELECT 
    t.id,
    u.name as user_name,
    a.title as activity_title,
    t.rating,
    t.is_approved,
    t.comment
FROM testimonials t
JOIN users u ON t.user_id = u.id
JOIN activities a ON t.activity_id = a.id
ORDER BY t.created_at DESC
LIMIT 10;
