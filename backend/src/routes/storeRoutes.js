import { Router } from 'express';
import { listStoresForUsers, ownerDashboard } from '../controllers/storeController.js';
import { requireAuth, requireRoles, USER_ROLES } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, listStoresForUsers);
router.get('/owner/dashboard', requireAuth, requireRoles(USER_ROLES.STORE_OWNER), ownerDashboard);

export default router;


