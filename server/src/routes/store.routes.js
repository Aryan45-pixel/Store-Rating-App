import { Router } from 'express';
import { body, query } from 'express-validator';
import { createStore, getStore, listRatingsForOwner, listStores } from '../controllers/store.controller.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

router.get('/', [query('name').optional().isString(), query('address').optional().isString()], listStores);
router.get('/:id', getStore);

router.post('/', [
	requireAuth,
	requireRoles(USER_ROLES.ADMIN),
	body('name').isString(),
	body('email').isEmail(),
	body('address').optional().isLength({ max: 400 }),
], createStore);

router.get('/:id/ratings', requireAuth, requireRoles(USER_ROLES.OWNER, USER_ROLES.ADMIN), listRatingsForOwner);

export default router;


