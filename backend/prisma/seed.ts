import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@adventure.com' },
    update: {},
    create: {
      email: 'admin@adventure.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created');

  // Create test users
  const testPassword = await bcrypt.hash('test123', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@test.com' },
    update: {},
    create: {
      email: 'test@test.com',
      password: testPassword,
      name: 'Test User',
      role: 'CUSTOMER',
    },
  });

  const johnPassword = await bcrypt.hash('john123', 10);
  const johnUser = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      password: johnPassword,
      name: 'John Doe',
      role: 'CUSTOMER',
    },
  });

  const sarahPassword = await bcrypt.hash('sarah123', 10);
  const sarahUser = await prisma.user.upsert({
    where: { email: 'sarah@example.com' },
    update: {},
    create: {
      email: 'sarah@example.com',
      password: sarahPassword,
      name: 'Sarah Smith',
      role: 'CUSTOMER',
    },
  });
  console.log('✅ Test users created');

  // Create sample activities
  const activities = await Promise.all([
    prisma.activity.upsert({
      where: { id: 1 },
      update: {},
      create: {
        title: 'Paragliding Adventure',
        description:
          'Experience the ultimate freedom of flight with panoramic views from 8,000 feet. Professional instructors ensure your safety while you soar through the skies.',
        category: 'ADVENTURE',
        price: 4999,
        duration: '2 hours',
        location: 'Bir Billing, Himachal Pradesh',
        imageUrl: 'https://source.unsplash.com/800x600/?paragliding',
        isActive: true,
      },
    }),
    prisma.activity.upsert({
      where: { id: 2 },
      update: {},
      create: {
        title: 'Scuba Diving Experience',
        description:
          'Explore the underwater world with certified diving instructors. Discover colorful coral reefs and exotic marine life in crystal clear waters.',
        category: 'WATER_SPORTS',
        price: 5999,
        duration: '4 hours',
        location: 'Andaman Islands',
        imageUrl: 'https://source.unsplash.com/800x600/?scuba-diving',
        isActive: true,
      },
    }),
    prisma.activity.upsert({
      where: { id: 3 },
      update: {},
      create: {
        title: 'Mountain Trekking',
        description:
          'Challenge yourself with a guided trek through pristine mountain trails. Witness breathtaking views and camp under the stars.',
        category: 'OUTDOOR',
        price: 3499,
        duration: '2 days',
        location: 'Manali, Himachal Pradesh',
        imageUrl: 'https://source.unsplash.com/800x600/?mountain,trekking',
        isActive: true,
      },
    }),
    prisma.activity.upsert({
      where: { id: 4 },
      update: {},
      create: {
        title: 'Bungee Jumping',
        description:
          'Take the leap of faith from 100 meters high. Experience the ultimate adrenaline rush with the highest bungee jump in India.',
        category: 'EXTREME',
        price: 3999,
        duration: '1 hour',
        location: 'Rishikesh, Uttarakhand',
        imageUrl: 'https://source.unsplash.com/800x600/?bungee-jumping',
        isActive: true,
      },
    }),
    prisma.activity.upsert({
      where: { id: 5 },
      update: {},
      create: {
        title: 'White Water Rafting',
        description:
          'Navigate through thrilling rapids on the holy Ganges river. Perfect for adventure seekers and water sports enthusiasts.',
        category: 'WATER_SPORTS',
        price: 2999,
        duration: '3 hours',
        location: 'Rishikesh, Uttarakhand',
        imageUrl: 'https://source.unsplash.com/800x600/?rafting',
        isActive: true,
      },
    }),
    prisma.activity.upsert({
      where: { id: 6 },
      update: {},
      create: {
        title: 'Rock Climbing',
        description:
          'Scale natural rock formations with expert guides. Suitable for beginners and experienced climbers alike.',
        category: 'OUTDOOR',
        price: 2499,
        duration: '4 hours',
        location: 'Hampi, Karnataka',
        imageUrl: 'https://source.unsplash.com/800x600/?rock-climbing',
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ Created ${activities.length} activities`);

  // Create sample bookings
  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        userId: testUser.id,
        activityId: activities[0].id,
        bookingDate: new Date('2024-12-25'),
        participants: 2,
        totalAmount: 9998,
        status: 'COMPLETED',
      },
    }),
    prisma.booking.create({
      data: {
        userId: johnUser.id,
        activityId: activities[1].id,
        bookingDate: new Date('2024-12-28'),
        participants: 1,
        totalAmount: 5999,
        status: 'COMPLETED',
      },
    }),
    prisma.booking.create({
      data: {
        userId: sarahUser.id,
        activityId: activities[2].id,
        bookingDate: new Date('2025-01-10'),
        participants: 3,
        totalAmount: 10497,
        status: 'CONFIRMED',
      },
    }),
    prisma.booking.create({
      data: {
        userId: testUser.id,
        activityId: activities[4].id,
        bookingDate: new Date('2025-01-15'),
        participants: 2,
        totalAmount: 5998,
        status: 'PENDING',
      },
    }),
  ]);
  console.log(`✅ Created ${bookings.length} bookings`);

  // Create sample testimonials
  const testimonials = await Promise.all([
    prisma.testimonial.create({
      data: {
        userId: testUser.id,
        activityId: activities[0].id,
        rating: 5,
        comment:
          'Absolutely thrilling experience! The instructors were professional and made us feel safe throughout. The views were breathtaking!',
        isApproved: true,
      },
    }),
    prisma.testimonial.create({
      data: {
        userId: johnUser.id,
        activityId: activities[1].id,
        rating: 5,
        comment:
          'Best scuba diving experience ever! The coral reefs were stunning and our guide was very knowledgeable. Highly recommended!',
        isApproved: true,
      },
    }),
    prisma.testimonial.create({
      data: {
        userId: sarahUser.id,
        activityId: activities[0].id,
        rating: 4,
        comment:
          'Great adventure! A bit scary at first but totally worth it. The team was amazing and very supportive.',
        isApproved: true,
      },
    }),
    prisma.testimonial.create({
      data: {
        userId: testUser.id,
        activityId: activities[1].id,
        rating: 5,
        comment:
          'Unforgettable underwater adventure! Saw so many colorful fish and even a sea turtle. Will definitely come back!',
        isApproved: false,
      },
    }),
  ]);
  console.log(`✅ Created ${testimonials.length} testimonials`);

  console.log('\n🎉 Database seeding completed successfully!');
  console.log('\n📋 Summary:');
  console.log(`   Users: ${1 + 3} (1 admin, 3 customers)`);
  console.log(`   Activities: ${activities.length}`);
  console.log(`   Bookings: ${bookings.length}`);
  console.log(`   Testimonials: ${testimonials.length}`);
  console.log('\n🔑 Test Credentials:');
  console.log('   Admin: admin@adventure.com / admin123');
  console.log('   User: test@test.com / test123');
  console.log('   User: john@example.com / john123');
  console.log('   User: sarah@example.com / sarah123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });