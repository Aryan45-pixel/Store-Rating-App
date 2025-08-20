import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = {
	ADMIN: 'ADMIN',
	USER: 'USER',
	OWNER: 'OWNER',
};

const userSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, minlength: 20, maxlength: 60 },
		email: { type: String, required: true, unique: true, lowercase: true, index: true },
		passwordHash: { type: String, required: true },
		address: { type: String, maxlength: 400 },
		role: { type: String, enum: Object.values(USER_ROLES), default: USER_ROLES.USER },
		store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
	},
	{ timestamps: true }
);

userSchema.methods.comparePassword = function (candidate) {
	return bcrypt.compare(candidate, this.passwordHash);
};

const User = mongoose.model('User', userSchema);
export default User;


