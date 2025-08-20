import { validationResult } from 'express-validator';
import { Rating } from '../models/Rating.js';

export async function upsertRating(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { storeId, value } = req.body;
    const rating = await Rating.findOneAndUpdate(
      { user: req.user.id, store: storeId },
      { value },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(rating);
  } catch (e) {
    next(e);
  }
}


