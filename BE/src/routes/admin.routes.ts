import { Router } from 'express';
import {
  createAnimal,
  createRegion,
  deleteAnimal,
  updateAnimal,
  updateRegion,
} from '../controllers/admin.controller.ts';
import { requireAuth } from '../middleware/auth.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import { createAnimalSchema, updateAnimalSchema } from '../schemas/animal.schema.ts';
import { createRegionSchema, updateRegionSchema } from '../schemas/region.schema.ts';

const router = Router();
router.use(requireAuth);

router.post('/animals', validate(createAnimalSchema), createAnimal);
router.put('/animals/:id', validate(updateAnimalSchema), updateAnimal);
router.delete('/animals/:id', deleteAnimal);
router.post('/regions', validate(createRegionSchema), createRegion);
router.put('/regions/:id', validate(updateRegionSchema), updateRegion);

export default router;
