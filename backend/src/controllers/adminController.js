import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
import { User, USER_ROLES } from '../models/User.js';
import { Store } from '../models/Store.js';
import { Rating } from '../models/Rating.js';

export async function getDashboardStats(req, res, next) {
  try {
    const [users, stores, ratings] = await Promise.all([
      User.countDocuments(),
      Store.countDocuments(),
      Rating.countDocuments(),
    ]);
    res.json({ users, stores, ratings });
  } catch (e) {
    next(e);
  }
}

export async function createUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, address, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, address, passwordHash, role });
    res.status(201).json({ id: user._id });
  } catch (e) {
    next(e);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { name, email, address, role, sort = 'createdAt', order = 'desc' } = req.query;
    const query = {};
    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (address) query.address = { $regex: address, $options: 'i' };
    if (role) query.role = role;
    const users = await User.find(query).sort({ [sort]: order === 'asc' ? 1 : -1 }).select('-passwordHash');
    res.json(users);
  } catch (e) {
    next(e);
  }
}

export async function getUserDetails(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    let ratingInfo = null;
    if (user.role === USER_ROLES.STORE_OWNER) {
      const store = await Store.findOne({ owner: user._id });
      if (store) {
        const agg = await Rating.aggregate([
          { $match: { store: store._id } },
          { $group: { _id: '$store', avg: { $avg: '$value' }, count: { $sum: 1 } } },
        ]);
        ratingInfo = agg[0] ? { average: agg[0].avg, count: agg[0].count } : { average: 0, count: 0 };
      }
    }
    res.json({ user, ratingInfo });
  } catch (e) {
    next(e);
  }
}

export async function createStore(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, address, ownerId } = req.body;
    const store = await Store.create({ name, email, address, owner: ownerId || null });
    res.status(201).json({ id: store._id });
  } catch (e) {
    next(e);
  }
}

export async function listStores(req, res, next) {
  try {
    const { name, email, address, sort = 'createdAt', order = 'desc' } = req.query;
    const query = {};
    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (address) query.address = { $regex: address, $options: 'i' };
    const stores = await Store.find(query).sort({ [sort]: order === 'asc' ? 1 : -1 });
    const storeIds = stores.map((s) => s._id);
    const ratingAgg = await Rating.aggregate([
      { $match: { store: { $in: storeIds } } },
      { $group: { _id: '$store', avg: { $avg: '$value' }, count: { $sum: 1 } } },
    ]);
    const ratingMap = new Map(ratingAgg.map((r) => [String(r._id), { average: r.avg, count: r.count }]));
    const rows = stores.map((s) => ({
      id: s._id,
      name: s.name,
      email: s.email,
      address: s.address,
      rating: ratingMap.get(String(s._id)) || { average: 0, count: 0 },
    }));
    res.json(rows);
  } catch (e) {
    next(e);
  }
}


