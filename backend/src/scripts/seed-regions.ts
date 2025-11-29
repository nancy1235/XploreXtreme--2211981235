import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedRegions() {
  console.log('🌍 Seeding regions...');

  const regions = [
    {
      name: 'Himalayas',
      description: 'Trek through the world\'s highest peaks, experience mountain culture, and witness breathtaking alpine landscapes.',
      imageUrl: 'images/activity-skiing-banner.jpg',
      order: 1,
      isFeatured: true,
    },
    {
      name: 'Swiss Alps',
      description: 'Ski pristine slopes, hike scenic trails, and explore charming alpine villages in the heart of Europe.',
      imageUrl: 'images/activity-skiing-banner.jpg',
      order: 2,
      isFeatured: true,
    },
    {
      name: 'New Zealand',
      description: 'Bungee jump, skydive, and explore stunning fjords in the adventure capital of the world.',
      imageUrl: 'images/activity-paragliding-banner.jpg',
      order: 3,
      isFeatured: true,
    },
    {
      name: 'Patagonia',
      description: 'Ice climbing, glacier trekking, and wilderness camping in South America\'s untamed frontier.',
      imageUrl: 'images/activity-iceClimbing-banner.jpg',
      order: 4,
      isFeatured: true,
    },
    {
      name: 'Southeast Asia',
      description: 'Diving coral reefs, jungle trekking, and exploring tropical paradise islands.',
      imageUrl: 'images/single-page-scuba.jpg',
      order: 5,
      isFeatured: false,
    },
    {
      name: 'Iceland',
      description: 'Ice caves, glacier hiking, and witnessing the Northern Lights in the land of fire and ice.',
      imageUrl: 'images/activity-iceClimbing-banner.jpg',
      order: 6,
      isFeatured: false,
    },
  ];

  for (const region of regions) {
    const existing = await prisma.region.findFirst({
      where: { name: region.name },
    });

    if (!existing) {
      await prisma.region.create({ data: region });
      console.log(`  ✓ Created region: ${region.name}`);
    } else {
      console.log(`  - Region already exists: ${region.name}`);
    }
  }

  console.log('✅ Regions seeding completed!');
}

seedRegions()
  .catch((e) => {
    console.error('❌ Error seeding regions:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
