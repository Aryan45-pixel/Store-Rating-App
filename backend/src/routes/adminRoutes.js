import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createStore,
  createUser,
  getDashboardStats,
  getUserDetails,
  listStores,
  listUsers,
} from '../controllers/adminController.js';
import { requireAuth, requireRoles, USER_ROLES } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRoles(USER_ROLES.SYSTEM_ADMIN));

router.get('/stats', getDashboardStats);

router.post(
  '/users',
  [
    body('name').isString().isLength({ min: 20, max: 60 }),
    body('email').isEmail(),
    body('address').optional().isString().isLength({ max: 400 }),
    body('password')
      .isLength({ min: 8, max: 16 })
      .matches(/[A-Z]/)
      .matches(/[!@#$%^&*(),.?":{}|<>_\-]/),
    body('role').isIn(Object.values(USER_ROLES)),
  ],
  createUser
);

router.get('/users', listUsers);
router.get('/users/:id', [param('id').isMongoId()], getUserDetails);

router.post(
  '/stores',
  [
    body('name').isString().isLength({ min: 1, max: 120 }),
    body('email').isEmail(),
    body('address').optional().isString().isLength({ max: 400 }),
    body('ownerId').optional().isMongoId(),
  ],
  createStore
);

router.get('/stores', listStores);

export default router;


