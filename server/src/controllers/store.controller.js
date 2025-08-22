import Store from '../models/Store.js';
import Rating from '../models/Rating.js';

export async function createStore(req, res, next) {
	try {
		const store = await Store.create(req.body);
		res.status(201).json(store);
	} catch (e) {
		next(e);
	}
}

export async function listStores(req, res, next) {
	try {
		const { name, address, ownerId, sort = 'createdAt', order = 'desc' } = req.query;
		const query = {};
		if (name) query.name = new RegExp(name, 'i');
		if (address) query.address = new RegExp(address, 'i');
		if (ownerId) query.owner = ownerId;
		const stores = await Store.find(query).sort({ [sort]: order === 'asc' ? 1 : -1 });
		res.json(stores);
	} catch (e) {
		next(e);
	}
}

export async function getStore(req, res, next) {
	try {
		const store = await Store.findById(req.params.id);
		if (!store) return res.status(404).json({ message: 'Not found' });
		res.json(store);
	} catch (e) {
		next(e);
	}
}

export async function listRatingsForOwner(req, res, next) {
	try {
		const storeId = req.params.id;
		const ratings = await Rating.find({ store: storeId }).populate('user', 'name email');
		const avg = ratings.length ? ratings.reduce((s, r) => s + r.score, 0) / ratings.length : 0;
		res.json({ ratings, average: Number(avg.toFixed(2)) });
	} catch (e) {
		next(e);
	}
}


