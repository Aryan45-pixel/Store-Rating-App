import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { createUser, getUser, listUsers } from '../controllers/user.controller.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { USER_ROLES } from '../models/User.js';
import handleValidation from '../middleware/validation.js';
import User from '../models/User.js';

const router = Router();

router.use(requireAuth);

router.get('/', [
	query('name').optional().isString(),
	query('email').optional().isString(),
	query('address').optional().isString(),
	query('role').optional().isString(),
], handleValidation, requireRoles(USER_ROLES.ADMIN), listUsers);

router.get('/:id', requireRoles(USER_ROLES.ADMIN), getUser);

router.post('/', [
	requireRoles(USER_ROLES.ADMIN),
	body('name').isString().isLength({ min: 3, max: 60 }),
	body('email').isEmail(),
	body('address').optional().isLength({ max: 400 }),
	body('password').isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, maxLength: 16 }),
	body('role').isIn(Object.values(USER_ROLES)),
], handleValidation, createUser);

// Update user
router.put('/:id', [
	requireRoles(USER_ROLES.ADMIN),
	param('id').isString(),
	body('name').optional().isString().isLength({ min: 3, max: 60 }),
	body('email').optional().isEmail(),
	body('address').optional().isLength({ max: 400 }),
	body('role').optional().isIn(Object.values(USER_ROLES)),
], handleValidation, async (req, res, next) => {
	try {
		const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!user) return res.status(404).json({ message: 'Not found' });
		res.json(user);
	} catch (e) { next(e); }
});

// Delete user
router.delete('/:id', [requireRoles(USER_ROLES.ADMIN), param('id').isString()], handleValidation, async (req, res, next) => {
	try {
		await User.findByIdAndDelete(req.params.id);
		res.json({ success: true });
	} catch (e) { next(e); }
});

export default router;


