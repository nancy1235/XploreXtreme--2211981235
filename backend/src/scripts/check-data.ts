import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
  const activities = await prisma.activity.count();
  const styles = await prisma.adventureStyle.count();
  const destinations = await prisma.destinationCategory.count();
  const testimonials = await prisma.testimonial.count();
  const regions = await prisma.region.count();

  console.log('Database Record Counts:');
  console.log('Activities:', activities);
  console.log('Adventure Styles:', styles);
  console.log('Destination Categories:', destinations);
  console.log('Testimonials:', testimonials);
  console.log('Regions:', regions);

  await prisma.$disconnect();
}

checkData();
