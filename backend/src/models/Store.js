import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, minlength: 1, maxlength: 120, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^(?:[a-zA-Z0-9_'^&\/+-])+(?:\.(?:[a-zA-Z0-9_'^&\/+-])+)*@(?:(?:[a-zA-Z0-9-])+\.)+[a-zA-Z]{2,}$/,
    },
    address: { type: String, maxlength: 400, default: '', trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
  },
  { timestamps: true }
);

storeSchema.index({ name: 'text', address: 'text' });

export const Store = mongoose.model('Store', storeSchema);


