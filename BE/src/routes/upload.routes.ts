import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.ts';

// Upload controller will be implemented in Sprint 2 (multer → Cloudinary)
const router = Router();
router.use(requireAuth);

// POST /api/admin/upload — placeholder, implemented in Sprint 2
router.post('/', (_req, res) => {
  res.status(501).json({ error: 'Upload endpoint not yet implemented. Coming in Sprint 2.' });
});

export default router;