import { Router } from 'express';
import { body, query } from 'express-validator';
import { createUser, getUser, listUsers } from '../controllers/user.controller.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

router.use(requireAuth);

router.get('/', [
	query('name').optional().isString(),
	query('email').optional().isString(),
	query('address').optional().isString(),
	query('role').optional().isString(),
], requireRoles(USER_ROLES.ADMIN), listUsers);

router.get('/:id', requireRoles(USER_ROLES.ADMIN), getUser);

router.post('/', [
	requireRoles(USER_ROLES.ADMIN),
	body('name').isString().isLength({ min: 20, max: 60 }),
	body('email').isEmail(),
	body('address').optional().isLength({ max: 400 }),
	body('passwordHash').isString(),
	body('role').isIn(Object.values(USER_ROLES)),
], createUser);

export default router;


