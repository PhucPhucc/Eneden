import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();
router.use(requireAuth);

router.post('/', (_req, res) => {
  res.status(501).json({ error: 'Upload endpoint not yet implemented. Coming in Sprint 2.' });
});

export default router;