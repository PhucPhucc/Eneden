import type { Request, Response, NextFunction } from "express";
import { prisma } from "../prisma/client.ts";
import { redListStatusSchema } from "../schemas/animal.schema.ts";

export async function getAnimals(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { status, regionSlug } = req.query;

    if (status !== undefined && typeof status !== 'string') {
      return res.status(400).json({ error: 'Invalid status filter' });
    }

    if (regionSlug !== undefined && typeof regionSlug !== 'string') {
      return res.status(400).json({ error: 'Invalid regionSlug filter' });
    }

    const parsedStatus = status ? redListStatusSchema.safeParse(status) : null;
    if (parsedStatus && !parsedStatus.success) {
      return res.status(400).json({ error: 'Invalid status filter' });
    }

    const animals = await prisma.animal.findMany({
      where: {
        ...(parsedStatus?.success && { redListStatus: parsedStatus.data }),
        ...(regionSlug && {
          regions: { some: { region: { slug: regionSlug } } },
        }),
      },
      include: { regions: { include: { region: true } } },
    });
    res.json(animals);
  } catch (e) {
    next(e);
  }
}

interface AnimalParams {
  slug: string;
}

export async function getAnimalBySlug(
  req: Request<AnimalParams>,
  res: Response,
  next: NextFunction,
) {
  try {
    const animal = await prisma.animal.findUnique({
      where: {
        slug: req.params.slug,
      },
      include: {
        regions: {
          include: { region: true },
        },
      },
    });

    if (!animal) {
      return res.status(404).json({ error: "Not found" });
    }

    res.json(animal);
  } catch (e) {
    next(e);
  }
}
