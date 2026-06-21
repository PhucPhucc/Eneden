import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../prisma/client.ts';

interface RegionParams {
  slug: string;
}

const regionInclude = {
  animals: {
    include: {
      animal: true,
    },
  },
};

export async function getRegions(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const regions = await prisma.region.findMany({
      include: regionInclude,
      orderBy: { nameVi: 'asc' },
    });

    res.json(regions);
  } catch (error) {
    next(error);
  }
}

export async function getRegionBySlug(
  req: Request<RegionParams>,
  res: Response,
  next: NextFunction,
) {
  try {
    const region = await prisma.region.findUnique({
      where: { slug: req.params.slug },
      include: regionInclude,
    });

    if (!region) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json(region);
  } catch (error) {
    next(error);
  }
}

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
      return res.status(404).json({ error: 'Not found' });
    }

    const regionAnimals = await prisma.regionAnimal.findMany({
      where: { regionId: region.id },
      include: {
        animal: {
          include: {
            regions: {
              include: { region: true },
            },
          },
        },
      },
    });

    res.json(regionAnimals.map((regionAnimal) => regionAnimal.animal));
  } catch (error) {
    next(error);
  }
}
