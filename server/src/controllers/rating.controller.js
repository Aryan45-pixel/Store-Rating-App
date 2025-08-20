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


