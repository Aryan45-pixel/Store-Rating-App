import { Router } from 'express';
import { body, param } from 'express-validator';
import { getUserRatingForStore, submitRating } from '../controllers/rating.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', [body('storeId').isString(), body('score').isInt({ min: 1, max: 5 })], submitRating);

router.get('/:storeId/my', [param('storeId').isString()], getUserRatingForStore);

export default router;


