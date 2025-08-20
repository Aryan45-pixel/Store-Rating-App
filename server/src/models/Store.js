import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, lowercase: true },
		address: { type: String, maxlength: 400 },
		owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
		averageRating: { type: Number, default: 0 },
		ratingsCount: { type: Number, default: 0 },
	},
	{ timestamps: true }
);

const Store = mongoose.model('Store', storeSchema);
export default Store;


