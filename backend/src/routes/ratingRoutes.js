import { Router } from 'express';
import { body } from 'express-validator';
import { upsertRating } from '../controllers/ratingController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post(
  '/',
  requireAuth,
  [body('storeId').isMongoId(), body('value').isInt({ min: 1, max: 5 })],
  upsertRating
);

export default router;


