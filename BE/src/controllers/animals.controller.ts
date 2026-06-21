import type { Request, Response, NextFunction } from "express";
import { prisma } from "../prisma/client.ts";

export async function getAnimals(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { status, regionSlug } = req.query as Record<string, string>;
    const animals = await prisma.animal.findMany({
      where: {
        ...(status && { redListStatus: status as any }),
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
