import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client.ts';
import { getAnimalsQuerySchema } from '../schemas/animal.schema.ts';

/**
 * Shared include for Animal queries — flatten the join table so each animal
 * has a plain `regions: Region[]` array instead of `regions: RegionAnimal[]`.
 */
const animalInclude = {
  regions: {
    include: { region: true },
  },
} as const;

/** Shape returned to clients — regions is a flat Region array. */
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

/**
 * GET /api/animals
 * Query params:
 *   status     — RedListStatus enum (EX|EW|CR|EN|VU|NT|LC)
 *   regionSlug — filter by region slug
 */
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

/**
 * GET /api/animals/:slug
 */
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
