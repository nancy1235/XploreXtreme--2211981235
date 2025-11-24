-- Promote an existing user to ADMIN role (adjust email as needed)
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';

-- If no such user exists, insert a new admin (replace password hash with a bcrypt hash)
-- To generate a bcrypt hash in Node: console.log(require('bcrypt').hashSync('AdminPass123', 10));
INSERT INTO "User" (email, password, name, role) VALUES (
  'admin@example.com',
  '$2b$10$replaceWithGeneratedHashxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  'Platform Admin',
  'ADMIN'
);