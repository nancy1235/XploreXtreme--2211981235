-- Sample testimonials for XploreXtreme
-- Run this after you have activities and users in the database

-- Insert sample testimonials (adjust user_id and activity_id based on your data)
INSERT INTO testimonials (user_id, activity_id, rating, comment, is_approved, created_at, updated_at) VALUES
-- Assuming user_id 1-5 exist and activity_id 1-6 exist
(1, 1, 5, 'The paragliding experience in Interlaken was beyond anything I could have imagined. Floating above the Swiss Alps with panoramic views of lakes and mountains was simply breathtaking!', true, NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days'),

(2, 2, 5, 'Exploring the Great Barrier Reef was a life-changing experience. The colorful coral formations and marine life were incredible. The instructors were professional and made us feel safe!', true, NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'),

(3, 3, 5, 'The trek to Everest Base Camp pushed me to my limits but was worth every step. The majestic views, rich culture, and sense of achievement made it unforgettable.', true, NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'),

(1, 4, 4, 'The mountain biking trails in Whistler are perfect for beginners. Our family had an amazing time navigating the gentle slopes and taking in the beautiful mountain scenery.', true, NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days'),

(4, 5, 5, 'Rock climbing in Yosemite Valley was both terrifying and exhilarating. The guides were exceptional, and the feeling of reaching the top of El Capitan was indescribable.', true, NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),

(5, 6, 4, 'White water rafting in Rishikesh was an adrenaline-pumping adventure. The crystal clear waters of the Ganges and the thrill of navigating the rapids made our trip memorable.', true, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),

(2, 1, 5, 'As someone afraid of heights, I was nervous about paragliding. But the instructors were so patient and reassuring. The flight was smooth and the views were absolutely stunning!', true, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

(3, 2, 4, 'Scuba diving was on my bucket list for years. This experience exceeded all expectations! Swimming alongside sea turtles and colorful fish in crystal-clear waters was magical.', true, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),

(4, 3, 5, 'Best hiking experience ever! The trails were well-maintained, guides were knowledgeable, and the scenery was out of this world. Already planning my next trek!', false, NOW() - INTERVAL '1 days', NOW() - INTERVAL '1 days'),

(5, 4, 4, 'Great mountain biking adventure! The bikes were top quality and the trails offered the perfect balance of challenge and fun. Highly recommend for adventure seekers!', false, NOW(), NOW());

-- Note: Make sure you have corresponding users and activities before running this
-- You may need to adjust user_id and activity_id values based on your actual data
