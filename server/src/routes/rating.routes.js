import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { deleteRating, getUserRatingForStore, listRatings, submitRating } from '../controllers/rating.controller.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import handleValidation from '../middleware/validation.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

router.use(requireAuth);

router.post('/', [body('storeId').isString(), body('score').isInt({ min: 1, max: 5 })], handleValidation, submitRating);

router.get('/:storeId/my', [param('storeId').isString()], handleValidation, getUserRatingForStore);

// Admin endpoints
router.get('/', [
	requireRoles(USER_ROLES.ADMIN),
	query('store').optional().isString(),
	query('user').optional().isString(),
	query('score').optional().isInt({ min: 1, max: 5 })
], handleValidation, listRatings);

router.delete('/:id', [requireRoles(USER_ROLES.ADMIN), param('id').isString()], handleValidation, deleteRating);

export default router;


