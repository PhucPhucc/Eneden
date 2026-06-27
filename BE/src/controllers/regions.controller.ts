import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../prisma/client.ts';

interface RegionParams {
  slug: string;
}

/**
 * Shared animal include for region queries — returns flat animal objects
 * without the join-table wrapper.
 */
const animalInclude = {
  regions: {
    include: { region: true },
  },
} as const;

function formatAnimalInRegion(ra: {
  animal: {
    id: string;
    slug: string;
    nameVi: string;
    nameEn: string;
    scientificName: string;
    redListStatus: string;
    heroImage: string;
    galleryImages: string[];
    descriptionVi: string;
    descriptionEn: string;
    storyVi: string;
    storyEn: string;
    threats: string[];
    facts: unknown;
    miniGame: unknown;
    conservationTrend: string | null;
    population: string | null;
    createdAt: Date;
    updatedAt: Date;
    regions: { region: unknown }[];
  };
}) {
  const { regions, ...rest } = ra.animal;
  return { ...rest, regions: regions.map((r) => r.region) };
}

/**
 * GET /api/regions
 * Returns all regions with a summary count of linked animals.
 */
export async function getRegions(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const regions = await prisma.region.findMany({
      orderBy: { nameVi: 'asc' },
      include: {
        animals: {
          include: { animal: true },
        },
      },
    });

    const formatted = regions.map(({ animals, ...region }) => ({
      ...region,
      totalAnimals: animals.length,
      animals: animals.map((ra) => ({
        id: ra.animal.id,
        slug: ra.animal.slug,
        nameVi: ra.animal.nameVi,
        nameEn: ra.animal.nameEn,
        redListStatus: ra.animal.redListStatus,
        heroImage: ra.animal.heroImage,
      })),
    }));

    res.json(formatted);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/regions/:slug
 * Returns full region details with thumbnail list of animals.
 */
export async function getRegionBySlug(
  req: Request<RegionParams>,
  res: Response,
  next: NextFunction,
) {
  try {
    const region = await prisma.region.findUnique({
      where: { slug: req.params.slug },
      include: {
        animals: {
          include: { animal: true },
        },
      },
    });

    if (!region) {
      return res.status(404).json({ error: 'Region not found' });
    }

    const { animals, ...rest } = region;
    res.json({
      ...rest,
      totalAnimals: animals.length,
      animals: animals.map((ra) => ({
        id: ra.animal.id,
        slug: ra.animal.slug,
        nameVi: ra.animal.nameVi,
        nameEn: ra.animal.nameEn,
        redListStatus: ra.animal.redListStatus,
        heroImage: ra.animal.heroImage,
      })),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/regions/:slug/animals
 * Returns full animal objects for a region.
 */
export async function getRegionAnimals(
  req: Request<RegionParams>,
  res: Response,
  next: NextFunction,
) {
  try {
    const region = await prisma.region.findUnique({
      where: { slug: req.params.slug },
      select: { id: true },
    });

    if (!region) {
      return res.status(404).json({ error: 'Region not found' });
    }

    const regionAnimals = await prisma.regionAnimal.findMany({
      where: { regionId: region.id },
      include: {
        animal: {
          include: animalInclude,
        },
      },
    });

    res.json(regionAnimals.map(formatAnimalInRegion));
  } catch (error) {
    next(error);
  }
}
