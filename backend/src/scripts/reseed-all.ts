import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function reseedAllData() {
  console.log('🔍 Checking existing data...\n');

  const counts = {
    activities: await prisma.activity.count(),
    styles: await prisma.adventureStyle.count(),
    destinations: await prisma.destinationCategory.count(),
    testimonials: await prisma.testimonial.count(),
    users: await prisma.user.count(),
    bookings: await prisma.booking.count(),
  };

  console.log('Current counts:');
  console.log(JSON.stringify(counts, null, 2));

  if (counts.activities === 0) {
    console.log('\n📝 Seeding activities...');
    await prisma.activity.createMany({
      data: [
        {
          title: 'Paragliding Adventure',
          description: 'Experience the thrill of flying with our paragliding package.',
          category: 'ADVENTURE',
          price: 5000,
          duration: '2 hours',
          location: 'Bir Billing, Himachal Pradesh',
          imageUrl: '/images/activity-paragliding-banner.jpg',
          isActive: true,
        },
        {
          title: 'Scuba Diving Experience',
          description: 'Explore underwater world with professional instructors.',
          category: 'WATER_SPORTS',
          price: 8000,
          duration: 'Half day',
          location: 'Andaman Islands',
          imageUrl: '/images/single-page-scuba.jpg',
          isActive: true,
        },
        {
          title: 'Skiing in Alps',
          description: 'Ski down pristine slopes with expert guides.',
          category: 'OUTDOOR',
          price: 12000,
          duration: 'Full day',
          location: 'Gulmarg, Kashmir',
          imageUrl: '/images/activity-skiing-banner.jpg',
          isActive: true,
        },
        {
          title: 'Ice Climbing Expedition',
          description: 'Challenge yourself with ice climbing adventure.',
          category: 'EXTREME',
          price: 15000,
          duration: '3 days',
          location: 'Ladakh',
          imageUrl: '/images/activity-iceClimbing-banner.jpg',
          isActive: true,
        },
        {
          title: 'Mountain Biking Trail',
          description: 'Navigate through challenging mountain trails.',
          category: 'OUTDOOR',
          price: 3000,
          duration: '4 hours',
          location: 'Manali, Himachal Pradesh',
          imageUrl: '/images/offer-biking.jpg',
          isActive: true,
        },
        {
          title: 'Bungee Jumping',
          description: 'Take the leap of faith from 83 meters.',
          category: 'ADVENTURE',
          price: 3500,
          duration: '1 hour',
          location: 'Rishikesh, Uttarakhand',
          imageUrl: '/images/offer-bungee-jumping.jpg',
          isActive: true,
        },
      ],
    });
    console.log('✅ Activities seeded');
  }

  if (counts.users === 0) {
    console.log('\n📝 Seeding users...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const hashedCustomerPass = await bcrypt.hash('password123', 10);

    await prisma.user.createMany({
      data: [
        {
          name: 'Admin User',
          email: 'admin@adventure.com',
          password: hashedPassword,
          role: 'ADMIN',
        },
        {
          name: 'John Doe',
          email: 'john@example.com',
          password: hashedCustomerPass,
          role: 'CUSTOMER',
        },
        {
          name: 'Sarah Smith',
          email: 'sarah@example.com',
          password: hashedCustomerPass,
          role: 'CUSTOMER',
        },
      ],
    });
    console.log('✅ Users seeded');
  }

  if (counts.styles === 0) {
    console.log('\n📝 Seeding adventure styles...');
    await prisma.adventureStyle.createMany({
      data: [
        {
          title: 'Solo Explorer',
          description: 'Perfect for independent travelers seeking personal adventure',
          icon: 'fas fa-user-astronaut',
          gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          features: ['Personal pace', 'Flexible itinerary', 'Self-discovery'],
          order: 1,
          isActive: true,
        },
        {
          title: 'Group Adventurer',
          description: 'Join fellow thrill-seekers for shared experiences',
          icon: 'fas fa-users',
          gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          features: ['Team activities', 'Social bonding', 'Shared memories'],
          order: 2,
          isActive: true,
        },
        {
          title: 'Adrenaline Junkie',
          description: 'Extreme sports and heart-pounding activities',
          icon: 'fas fa-fire',
          gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
          features: ['High intensity', 'Extreme challenges', 'Ultimate rush'],
          order: 3,
          isActive: true,
        },
      ],
    });
    console.log('✅ Adventure styles seeded');
  }

  if (counts.destinations === 0) {
    console.log('\n📝 Seeding destination categories...');
    await prisma.destinationCategory.createMany({
      data: [
        { type: 'ENVIRONMENT', title: 'Mountain Peaks', description: 'High altitude adventures', order: 1, isActive: true },
        { type: 'ENVIRONMENT', title: 'Tropical Beaches', description: 'Coastal paradise', order: 2, isActive: true },
        { type: 'DIFFICULTY', title: 'Beginner Friendly', description: 'Easy terrain for starters', order: 1, isActive: true },
        { type: 'DIFFICULTY', title: 'Expert Level', description: 'Challenging expeditions', order: 2, isActive: true },
        { type: 'SEASONAL', title: 'Summer Adventures', description: 'June to September', order: 1, isActive: true },
        { type: 'SEASONAL', title: 'Winter Wonders', description: 'December to February', order: 2, isActive: true },
        { type: 'POPULAR', title: 'Himalayan Trails', description: 'Most sought after', order: 1, isActive: true },
        { type: 'TRENDING', title: 'Desert Safari', description: 'Rising trend', order: 1, isActive: true },
      ],
    });
    console.log('✅ Destination categories seeded');
  }

  const finalCounts = {
    activities: await prisma.activity.count(),
    styles: await prisma.adventureStyle.count(),
    destinations: await prisma.destinationCategory.count(),
    users: await prisma.user.count(),
  };

  console.log('\n✅ Final counts:');
  console.log(JSON.stringify(finalCounts, null, 2));

  await prisma.$disconnect();
  console.log('\n🎉 Database check complete!');
}

reseedAllData().catch(console.error);
