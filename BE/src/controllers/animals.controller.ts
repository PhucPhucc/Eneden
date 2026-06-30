import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client.js';
import {
  getAnimalsQuerySchema,
  getRandomAnimalsQuerySchema,
} from '../schemas/animal.schema.js';

const animalInclude = {
  regions: {
    include: { region: true },
  },
} as const;

function formatAnimal(animal: AnimalWithRegions) {
  const { regions, ...rest } = animal;
  return {
    ...rest,
    regions: regions.map((ra) => ra.region),
  };
}

type AnimalWithRegions = Awaited<ReturnType<typeof prisma.animal.findMany>>[number] & {
  regions: { region: { id: string; slug: string; nameVi: string; nameEn: string; province: string; lat: number; lng: number; heroImage: string; descriptionVi: string; descriptionEn: string } }[];
};

export async function getAnimals(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = getAnimalsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid query params', details: parsed.error.flatten() });
    }

    const { status, regionSlug } = parsed.data;

    const animals = await prisma.animal.findMany({
      where: {
        ...(status && { redListStatus: status }),
        ...(regionSlug && {
          regions: { some: { region: { slug: regionSlug } } },
        }),
      },
      include: animalInclude,
      orderBy: { nameVi: 'asc' },
    });

    res.json(animals.map(formatAnimal));
  } catch (e) {
    next(e);
  }
}

interface AnimalParams {
  slug: string;
}

export async function getRandomAnimals(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = getRandomAnimalsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid query params', details: parsed.error.flatten() });
    }

    const { limit } = parsed.data;
    const total = await prisma.animal.count();
    const take = Math.min(limit, total);

    if (take === 0) {
      return res.json([]);
    }

    const randomIds = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Animal" ORDER BY RANDOM() LIMIT ${take}
    `;

    const ids = randomIds.map((row) => row.id);
    const animals = await prisma.animal.findMany({
      where: { id: { in: ids } },
      include: animalInclude,
    });

    const order = new Map(ids.map((id, index) => [id, index]));
    animals.sort((a, b) => order.get(a.id)! - order.get(b.id)!);

    res.json(animals.map(formatAnimal));
  } catch (e) {
    next(e);
  }
}

export async function getAnimalBySlug(
  req: Request<AnimalParams>,
  res: Response,
  next: NextFunction,
) {
  try {
    const animal = await prisma.animal.findUnique({
      where: { slug: req.params.slug },
      include: animalInclude,
    });

    if (!animal) {
      return res.status(404).json({ error: 'Animal not found' });
    }

    res.json(formatAnimal(animal as AnimalWithRegions));
  } catch (e) {
    next(e);
  }
}
