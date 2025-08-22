import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { createStore, getStore, listRatingsForOwner, listStores } from '../controllers/store.controller.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { USER_ROLES } from '../models/User.js';
import Store from '../models/Store.js';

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

// Update store
router.put('/:id', [
	requireAuth,
	requireRoles(USER_ROLES.ADMIN),
	param('id').isString(),
	body('name').optional().isString(),
	body('email').optional().isEmail(),
	body('address').optional().isLength({ max: 400 }),
], async (req, res, next) => {
	try {
		const store = await Store.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!store) return res.status(404).json({ message: 'Not found' });
		res.json(store);
	} catch (e) { next(e); }
});

// Delete store
router.delete('/:id', [requireAuth, requireRoles(USER_ROLES.ADMIN), param('id').isString()], async (req, res, next) => {
	try {
		await Store.findByIdAndDelete(req.params.id);
		res.json({ success: true });
	} catch (e) { next(e); }
});

router.get('/:id/ratings', requireAuth, requireRoles(USER_ROLES.OWNER, USER_ROLES.ADMIN), listRatingsForOwner);

export default router;


