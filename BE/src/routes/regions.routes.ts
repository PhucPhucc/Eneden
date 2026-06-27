import { Router } from 'express';
import {
  getRegionAnimals,
  getRegionBySlug,
  getRegions,
} from '../controllers/regions.controller.js';

const router = Router();
router.get('/', getRegions);
router.get('/:slug/animals', getRegionAnimals);
router.get('/:slug', getRegionBySlug);
export default router;
