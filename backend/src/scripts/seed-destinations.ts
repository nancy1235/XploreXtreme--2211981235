import { PrismaClient, DestinationType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const destinations = [
    // Environment
    { type: DestinationType.ENVIRONMENT, title: 'Mountains', description: 'Hikes, climbs, alpine adventures.', order: 1 },
    { type: DestinationType.ENVIRONMENT, title: 'Water', description: 'Diving, rafting, canyoning.', order: 2 },
    { type: DestinationType.ENVIRONMENT, title: 'Air', description: 'Paragliding & aerial views.', order: 3 },
    { type: DestinationType.ENVIRONMENT, title: 'Forest/Wild', description: 'Jungle treks & eco trails.', order: 4 },
    
    // Difficulty
    { type: DestinationType.DIFFICULTY, title: 'Beginner', description: 'Accessible & safe.', order: 1 },
    { type: DestinationType.DIFFICULTY, title: 'Intermediate', description: 'Skill-building.', order: 2 },
    { type: DestinationType.DIFFICULTY, title: 'Challenging', description: 'Adrenaline boost.', order: 3 },
    { type: DestinationType.DIFFICULTY, title: 'Expert/Extreme', description: 'High risk, high reward.', order: 4 },
    
    // Seasonal
    { type: DestinationType.SEASONAL, title: 'Winter Specials', description: 'Ice climbing & high altitude treks.', order: 1 },
    { type: DestinationType.SEASONAL, title: 'Monsoon Treks', description: 'Lush rainforest ridge walks.', order: 2 },
    
    // Popular
    { type: DestinationType.POPULAR, title: 'Paragliding Ridge', description: 'High booking momentum.', order: 1 },
    { type: DestinationType.POPULAR, title: 'River Rapids Zone', description: 'Peak family interest.', order: 2 },
    { type: DestinationType.POPULAR, title: 'Coral Reef Bay', description: 'Diving photo hotspots.', order: 3 },
  ];

  for (const dest of destinations) {
    await prisma.destinationCategory.upsert({
      where: { id: 0 }, // Will always create new
      create: dest,
      update: dest,
    });
  }

  console.log('✅ Seeded destination categories successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
