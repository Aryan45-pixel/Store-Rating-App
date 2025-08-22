import Rating from '../models/Rating.js';
import Store from '../models/Store.js';

async function recalcStoreAggregate(storeId) {
	const agg = await Rating.aggregate([
		{ $match: { store: new Store({ _id: storeId })._id } },
		{ $group: { _id: '$store', avg: { $avg: '$score' }, count: { $sum: 1 } } },
	]);
	const { avg = 0, count = 0 } = agg[0] || {};
	await Store.findByIdAndUpdate(storeId, { averageRating: Number(avg.toFixed(2)), ratingsCount: count });
}

export async function submitRating(req, res, next) {
	try {
		const { storeId, score } = req.body;
		const rating = await Rating.findOneAndUpdate(
			{ store: storeId, user: req.userId },
			{ $set: { score } },
			{ new: true, upsert: true }
		);
		await recalcStoreAggregate(storeId);
		res.status(201).json(rating);
	} catch (e) {
		next(e);
	}
}

export async function getUserRatingForStore(req, res, next) {
	try {
		const { storeId } = req.params;
		const rating = await Rating.findOne({ store: storeId, user: req.userId });
		res.json(rating || null);
	} catch (e) {
		next(e);
	}
}

// ADMIN: list all ratings with optional filters
export async function listRatings(req, res, next) {
	try {
		const { store, user, score } = req.query;
		const query = {};
		if (store) query.store = store;
		if (user) query.user = user;
		if (score) query.score = Number(score);
		const ratings = await Rating.find(query).sort({ createdAt: -1 });
		res.json(ratings);
	} catch (e) {
		next(e);
	}
}

// ADMIN: delete a rating and recalc aggregates
export async function deleteRating(req, res, next) {
	try {
		const { id } = req.params;
		const rating = await Rating.findByIdAndDelete(id);
		if (!rating) return res.status(404).json({ message: 'Not found' });
		await recalcStoreAggregate(rating.store);
		res.json({ success: true });
	} catch (e) {
		next(e);
	}
}


