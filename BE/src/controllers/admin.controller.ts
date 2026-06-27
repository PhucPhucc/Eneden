import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../prisma/client.js';
import type { CreateAnimalInput, UpdateAnimalInput } from '../schemas/animal.schema.js';
import type { CreateRegionInput, UpdateRegionInput } from '../schemas/region.schema.js';


const animalInclude = {
  regions: {
    include: { region: true },
  },
};

function getIdParam(req: Request): string | null {
  const id = req.params['id'];
  return typeof id === 'string' ? id : null;
}

function buildAnimalCreateData(body: CreateAnimalInput): Prisma.AnimalCreateInput {
  const data: Prisma.AnimalCreateInput = {
    slug: body.slug,
    nameVi: body.nameVi,
    nameEn: body.nameEn,
    scientificName: body.scientificName,
    redListStatus: body.redListStatus,
    heroImage: body.heroImage,
    galleryImages: body.galleryImages,
    descriptionVi: body.descriptionVi,
    descriptionEn: body.descriptionEn,
    storyVi: body.storyVi,
    storyEn: body.storyEn,
    threats: body.threats,
    facts: body.facts as Prisma.InputJsonValue,
    miniGame: body.miniGame as Prisma.InputJsonValue,
  };

  if (body.conservationTrend !== undefined) {
    data.conservationTrend = body.conservationTrend;
  }

  if (body.population !== undefined) {
    data.population = body.population;
  }

  if (body.regionIds.length > 0) {
    data.regions = {
      create: body.regionIds.map((regionId) => ({
        region: { connect: { id: regionId } },
      })),
    };
  }

  return data;
}

function buildAnimalUpdateData(body: UpdateAnimalInput): Prisma.AnimalUpdateInput {
  const data: Prisma.AnimalUpdateInput = {};

  if (body.slug !== undefined) data.slug = body.slug;
  if (body.nameVi !== undefined) data.nameVi = body.nameVi;
  if (body.nameEn !== undefined) data.nameEn = body.nameEn;
  if (body.scientificName !== undefined) data.scientificName = body.scientificName;
  if (body.redListStatus !== undefined) data.redListStatus = body.redListStatus;
  if (body.heroImage !== undefined) data.heroImage = body.heroImage;
  if (body.galleryImages !== undefined) data.galleryImages = { set: body.galleryImages };
  if (body.descriptionVi !== undefined) data.descriptionVi = body.descriptionVi;
  if (body.descriptionEn !== undefined) data.descriptionEn = body.descriptionEn;
  if (body.storyVi !== undefined) data.storyVi = body.storyVi;
  if (body.storyEn !== undefined) data.storyEn = body.storyEn;
  if (body.threats !== undefined) data.threats = { set: body.threats };
  if (body.facts !== undefined) data.facts = body.facts as Prisma.InputJsonValue;
  if (body.miniGame !== undefined) data.miniGame = body.miniGame as Prisma.InputJsonValue;
  if (body.conservationTrend !== undefined) data.conservationTrend = body.conservationTrend;
  if (body.population !== undefined) data.population = body.population;

  if (body.regionIds !== undefined) {
    data.regions = {
      deleteMany: {},
      create: body.regionIds.map((regionId) => ({
        region: { connect: { id: regionId } },
      })),
    };
  }

  return data;
}

function buildRegionUpdateData(body: UpdateRegionInput): Prisma.RegionUpdateInput {
  const data: Prisma.RegionUpdateInput = {};

  if (body.slug !== undefined) data.slug = body.slug;
  if (body.nameVi !== undefined) data.nameVi = body.nameVi;
  if (body.nameEn !== undefined) data.nameEn = body.nameEn;
  if (body.province !== undefined) data.province = body.province;
  if (body.lat !== undefined) data.lat = body.lat;
  if (body.lng !== undefined) data.lng = body.lng;
  if (body.heroImage !== undefined) data.heroImage = body.heroImage;
  if (body.descriptionVi !== undefined) data.descriptionVi = body.descriptionVi;
  if (body.descriptionEn !== undefined) data.descriptionEn = body.descriptionEn;

  return data;
}

export async function createAnimal(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const body = req.body as CreateAnimalInput;
    const animal = await prisma.animal.create({
      data: buildAnimalCreateData(body),
      include: animalInclude,
    });

    res.status(201).json(animal);
  } catch (error) {
    next(error);
  }
}

export async function updateAnimal(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = getIdParam(req);
    if (!id) {
      return res.status(400).json({ error: 'Missing id' });
    }

    const existingAnimal = await prisma.animal.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingAnimal) {
      return res.status(404).json({ error: 'Not found' });
    }

    const animal = await prisma.animal.update({
      where: { id },
      data: buildAnimalUpdateData(req.body as UpdateAnimalInput),
      include: animalInclude,
    });

    res.json(animal);
  } catch (error) {
    next(error);
  }
}

export async function deleteAnimal(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = getIdParam(req);
    if (!id) {
      return res.status(400).json({ error: 'Missing id' });
    }

    const existingAnimal = await prisma.animal.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingAnimal) {
      return res.status(404).json({ error: 'Not found' });
    }

    await prisma.regionAnimal.deleteMany({ where: { animalId: id } });
    await prisma.animal.delete({ where: { id } });

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function createRegion(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const region = await prisma.region.create({
      data: req.body as CreateRegionInput,
    });

    res.status(201).json(region);
  } catch (error) {
    next(error);
  }
}

export async function updateRegion(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = getIdParam(req);
    if (!id) {
      return res.status(400).json({ error: 'Missing id' });
    }

    const existingRegion = await prisma.region.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingRegion) {
      return res.status(404).json({ error: 'Not found' });
    }

    const region = await prisma.region.update({
      where: { id },
      data: buildRegionUpdateData(req.body as UpdateRegionInput),
    });

    res.json(region);
  } catch (error) {
    next(error);
  }
}
