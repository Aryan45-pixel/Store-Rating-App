import { Router } from 'express';
import { body } from 'express-validator';
import { changePassword, login, signup } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .matches(/[A-Z]/)
  .withMessage('Must include uppercase')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-]/)
  .withMessage('Must include special character');

router.post(
  '/signup',
  [
    body('name').isString().isLength({ min: 20, max: 60 }),
    body('email').isEmail(),
    body('address').optional().isString().isLength({ max: 400 }),
    passwordRule,
  ],
  signup
);

// Alias for clients expecting /register
router.post(
  '/register',
  [
    body('name').isString().isLength({ min: 20, max: 60 }),
    body('email').isEmail(),
    body('address').optional().isString().isLength({ max: 400 }),
    passwordRule,
  ],
  signup
);

router.post('/login', [body('email').isEmail(), body('password').isString().notEmpty()], login);

router.post(
  '/change-password',
  requireAuth,
  [
    body('currentPassword').isString().notEmpty(),
    body('newPassword')
      .isLength({ min: 8, max: 16 })
      .matches(/[A-Z]/)
      .matches(/[!@#$%^&*(),.?":{}|<>_\-]/),
  ],
  changePassword
);

export default router;


