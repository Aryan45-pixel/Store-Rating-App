import { Router } from 'express';
import { body } from 'express-validator';
import { changePassword, login, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post(
	'/register',
	[
		body('name').isString().isLength({ min: 20, max: 60 }),
		body('email').isEmail(),
		body('address').optional().isLength({ max: 400 }),
		body('password').isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, maxLength: 16 }),
	],
	register
);

router.post('/login', [body('email').isEmail(), body('password').isString()], login);

router.post(
	'/change-password',
	requireAuth,
	[body('currentPassword').isString(), body('newPassword').isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, maxLength: 16 })],
	changePassword
);

export default router;


