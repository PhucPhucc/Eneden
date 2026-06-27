import { z } from 'zod';

export const redListStatusSchema = z.enum(['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC']);

const factSchema = z
  .object({
    vi: z.string().min(1),
    en: z.string().min(1),
  })
  .strict();

const miniGameSchema = z
  .object({
    type: z.enum(['matching', 'puzzle', 'quiz', 'sort']),
    config: z.record(z.string(), z.unknown()),
  })
  .strict();

export const createAnimalSchema = z
  .object({
    slug: z.string().min(1),
    nameVi: z.string().min(1),
    nameEn: z.string().min(1),
    scientificName: z.string().min(1),
    redListStatus: redListStatusSchema,
    heroImage: z.string().url(),
    galleryImages: z.array(z.string().url()).default([]),
    descriptionVi: z.string().min(1),
    descriptionEn: z.string().min(1),
    storyVi: z.string().min(1),
    storyEn: z.string().min(1),
    threats: z.array(z.string().min(1)).default([]),
    facts: z.array(factSchema),
    miniGame: miniGameSchema,
    conservationTrend: z.string().min(1).optional(),
    population: z.string().min(1).optional(),
    regionIds: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const updateAnimalSchema = createAnimalSchema.partial();

/** Query params for GET /api/animals */
export const getAnimalsQuerySchema = z.object({
  status: redListStatusSchema.optional(),
  regionSlug: z.string().min(1).optional(),
});

export type CreateAnimalInput = z.infer<typeof createAnimalSchema>;
export type UpdateAnimalInput = z.infer<typeof updateAnimalSchema>;
export type GetAnimalsQuery = z.infer<typeof getAnimalsQuerySchema>;
