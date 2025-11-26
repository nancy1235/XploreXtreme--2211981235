-- Seed adventure styles data
INSERT INTO adventure_styles (title, description, icon, gradient, features, "order", is_active, created_at, updated_at) VALUES
('Solo Adventure', 'Perfect for independent travelers seeking self-discovery.', 'fas fa-user-astronaut', 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', '["Flexible itineraries", "Personal growth focus"]', 1, true, NOW(), NOW()),
('Daredevil Adventure', 'Thrills and excitement for the bold-hearted.', 'fas fa-fire', 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', '["Extreme Sports", "High adrenaline rush"]', 2, true, NOW(), NOW()),
('Family Adventure', 'Create unforgettable moments with your loved ones.', 'fas fa-users', 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', '["Kid-friendly activities", "Safe and enjoyable"]', 3, true, NOW(), NOW()),
('Comfort Adventure', 'Relax and enjoy while exploring new places.', 'fas fa-spa', 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', '["Luxury accommodations", "Hassle-free plans"]', 4, true, NOW(), NOW()),
('Hiking Adventure', 'Explore breathtaking trails and landscapes.', 'fas fa-hiking', 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', '["Guided or solo options", "Nature-focused activities"]', 5, true, NOW(), NOW()),
('Biking Adventure', 'Feel the thrill of exploring on two wheels.', 'fas fa-biking', 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', '["Scenic bike routes", "All skill levels welcome"]', 6, true, NOW(), NOW());
