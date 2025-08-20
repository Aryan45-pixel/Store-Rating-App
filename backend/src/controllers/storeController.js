import { validationResult } from 'express-validator';
import { Store } from '../models/Store.js';
import { Rating } from '../models/Rating.js';

export async function listStoresForUsers(req, res, next) {
  try {
    const { name, address, sort = 'name', order = 'asc' } = req.query;
    const query = {};
    if (name) query.name = { $regex: name, $options: 'i' };
    if (address) query.address = { $regex: address, $options: 'i' };

    const stores = await Store.find(query).sort({ [sort]: order === 'asc' ? 1 : -1 });
    const storeIds = stores.map((s) => s._id);
    const [ratings, myRatings] = await Promise.all([
      Rating.aggregate([
        { $match: { store: { $in: storeIds } } },
        { $group: { _id: '$store', avg: { $avg: '$value' }, count: { $sum: 1 } } },
      ]),
      Rating.find({ user: req.user.id, store: { $in: storeIds } }),
    ]);
    const ratingMap = new Map(ratings.map((r) => [String(r._id), { average: r.avg, count: r.count }]));
    const myRatingMap = new Map(myRatings.map((r) => [String(r.store), r.value]));

    res.json(
      stores.map((s) => ({
        id: s._id,
        name: s.name,
        address: s.address,
        overallRating: ratingMap.get(String(s._id)) || { average: 0, count: 0 },
        myRating: myRatingMap.get(String(s._id)) || null,
      }))
    );
  } catch (e) {
    next(e);
  }
}

export async function ownerDashboard(req, res, next) {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) return res.status(404).json({ message: 'Store not found for owner' });
    const ratings = await Rating.find({ store: store._id }).populate('user', 'name email');
    const agg = await Rating.aggregate([
      { $match: { store: store._id } },
      { $group: { _id: '$store', avg: { $avg: '$value' }, count: { $sum: 1 } } },
    ]);
    const stats = agg[0] ? { average: agg[0].avg, count: agg[0].count } : { average: 0, count: 0 };
    res.json({ store: { id: store._id, name: store.name }, ratings, stats });
  } catch (e) {
    next(e);
  }
}


