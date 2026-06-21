import 'dotenv/config';
// import { PrismaClient } from '../generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) throw new Error('DATABASE_URL environment variable is not set');

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.animal.upsert({
    where: { slug: 'lu-ot' },
    update: {},
    create: {
      slug: 'lu-ot',
      nameVi: 'Lưỡng cư lược',
      nameEn: 'Crocodile Salamander',
      scientificName: 'Tylototriton sp.',
      redListStatus: 'CR',
      heroImage: 'https://res.cloudinary.com/placeholder/lu-ot.jpg',
      galleryImages: [],
      descriptionVi: 'Mô tả tiếng Việt...',
      descriptionEn: 'English description...',
      storyVi: 'Câu chuyện tiếng Việt...',
      storyEn: 'English story...',
      threats: ['Mất môi trường sống', 'Săn bắt'],
      facts: [{ vi: 'Sự thật 1', en: 'Fact 1' }],
      miniGame: { type: 'quiz', config: { questions: [] } },
    },
  });
  console.log('Seeded ✓');
}

main().finally(() => prisma.$disconnect());
