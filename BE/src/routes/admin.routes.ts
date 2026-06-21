import { Router } from 'express';
import { getAnimals, getAnimalBySlug } from '../controllers/animals.controller.ts';

const router = Router();
router.get('/', getAnimals);
router.get('/:slug', getAnimalBySlug);
export default router;