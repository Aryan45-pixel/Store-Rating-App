import { Router } from 'express';
import { body } from 'express-validator';
import { changePassword, login, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import handleValidation from '../middleware/validation.js';

const router = Router();

router.post(
	'/register',
	[
		body('name').isString().isLength({ min: 3, max: 60 }),
		body('email').isEmail(),
		body('address').optional().isLength({ max: 400 }),
		body('password').isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, maxLength: 16 }),
		body('role').optional().isIn(['USER', 'OWNER']),
	],
	handleValidation,
	register
);

router.post('/login', [body('email').isEmail(), body('password').isString()], handleValidation, login);

router.post(
	'/change-password',
	requireAuth,
	[body('currentPassword').isString(), body('newPassword').isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, maxLength: 16 })],
	handleValidation,
	changePassword
);

export default router;


