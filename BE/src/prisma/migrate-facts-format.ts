import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

type LegacyFact = { vi: string; en: string };
type NewFact = {
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
};

function isLegacyFact(value: unknown): value is LegacyFact {
  return (
    typeof value === 'object' &&
    value !== null &&
    'vi' in value &&
    'en' in value &&
    !('titleVi' in value)
  );
}

function migrateFact(fact: unknown): NewFact | unknown {
  if (!isLegacyFact(fact)) return fact;

  return {
    titleVi: 'Sự thật thú vị',
    titleEn: 'Fun fact',
    contentVi: fact.vi,
    contentEn: fact.en,
  };
}

async function main() {
  const animals = await prisma.animal.findMany({
    select: { id: true, slug: true, facts: true },
  });

  let updated = 0;

  for (const animal of animals) {
    if (!Array.isArray(animal.facts)) continue;

    const needsMigration = animal.facts.some(isLegacyFact);
    if (!needsMigration) continue;

    const migratedFacts = animal.facts.map(migrateFact);

    await prisma.animal.update({
      where: { id: animal.id },
      data: { facts: migratedFacts },
    });

    updated += 1;
    console.log(`✅ Migrated facts for: ${animal.slug}`);
  }

  console.log(`Done. Updated ${updated}/${animals.length} animals.`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
