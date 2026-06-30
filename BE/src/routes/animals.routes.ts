import { Router } from 'express';
import {
  getAnimals,
  getAnimalBySlug,
  getRandomAnimals,
} from '../controllers/animals.controller.js';

const router = Router();
router.get('/', getAnimals);
router.get('/random', getRandomAnimals);
router.get('/:slug', getAnimalBySlug);
export default router;