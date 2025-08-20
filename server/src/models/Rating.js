import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
	{
		store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
		user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
		score: { type: Number, min: 1, max: 5, required: true },
	},
	{ timestamps: true }
);

ratingSchema.index({ store: 1, user: 1 }, { unique: true });

const Rating = mongoose.model('Rating', ratingSchema);
export default Rating;


