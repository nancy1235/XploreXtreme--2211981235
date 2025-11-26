import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const users = [
    { email: 'john.doe@example.com', name: 'John Doe', role: Role.CUSTOMER },
    { email: 'jane.smith@example.com', name: 'Jane Smith', role: Role.CUSTOMER },
    { email: 'mike.wilson@example.com', name: 'Mike Wilson', role: Role.CUSTOMER },
    { email: 'sarah.jones@example.com', name: 'Sarah Jones', role: Role.CUSTOMER },
    { email: 'david.brown@example.com', name: 'David Brown', role: Role.CUSTOMER },
  ];

  for (const userData of users) {
    const existing = await prisma.user.findUnique({
      where: { email: userData.email },
    });

    if (!existing) {
      await prisma.user.create({
        data: {
          ...userData,
          password,
        },
      });
      console.log(`✅ Created user: ${userData.name} (${userData.email})`);
    } else {
      console.log(`⏭️  User already exists: ${userData.email}`);
    }
  }

  console.log('\n📋 User Credentials:');
  console.log('===================');
  users.forEach((u) => {
    console.log(`Email: ${u.email} | Password: password123`);
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
