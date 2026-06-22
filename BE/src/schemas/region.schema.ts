import { z } from 'zod';

export const createRegionSchema = z
  .object({
    slug: z.string().min(1),
    nameVi: z.string().min(1),
    nameEn: z.string().min(1),
    province: z.string().min(1),
    lat: z.number(),
    lng: z.number(),
    heroImage: z.string().url(),
    descriptionVi: z.string().min(1),
    descriptionEn: z.string().min(1),
  })
  .strict();

export const updateRegionSchema = createRegionSchema.partial();

export type CreateRegionInput = z.infer<typeof createRegionSchema>;
export type UpdateRegionInput = z.infer<typeof updateRegionSchema>;
