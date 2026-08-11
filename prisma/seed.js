const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial categories...');
  
  const categories = [
    { name: 'Newborn Nooluket Girls', description: 'Beautiful dresses for newborns, Nooluket ceremonies, girls and special occasions.' },
    { name: 'Traditional', description: 'Elegant traditional Indian outfits for celebrations, festivals and special occasions.' }
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: c,
    });
  }
  
  console.log('Categories seeded.');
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
