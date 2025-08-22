import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { USER_ROLES } from '../models/User.js';

function signToken(user) {
	const payload = { sub: user._id.toString(), role: user.role };
	return jwt.sign(payload, process.env.JWT_SECRET || 'supersecretjwt', { expiresIn: '7d' });
}

export async function register(req, res, next) {
	try {
		const { name, email, password, address, role } = req.body;
		if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already used' });
		const passwordHash = await bcrypt.hash(password, 10);
		const resolvedRole = role && [USER_ROLES.USER, USER_ROLES.OWNER].includes(role) ? role : USER_ROLES.USER;
		const user = await User.create({ name, email, address, passwordHash, role: resolvedRole });
		const token = signToken(user);
		res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
	} catch (e) {
		next(e);
	}
}

export async function login(req, res, next) {
	try {
		const { email, password } = req.body;
		const user = await User.findOne({ email });
		if (!user) return res.status(401).json({ message: 'Invalid credentials' });
		const ok = await user.comparePassword(password);
		if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
		const token = signToken(user);
		res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
	} catch (e) {
		next(e);
	}
}

export async function changePassword(req, res, next) {
	try {
		const { currentPassword, newPassword } = req.body;
		const user = await User.findById(req.userId);
		if (!user) return res.status(404).json({ message: 'User not found' });
		const ok = await user.comparePassword(currentPassword);
		if (!ok) return res.status(400).json({ message: 'Current password incorrect' });
		user.passwordHash = await bcrypt.hash(newPassword, 10);
		await user.save();
		res.json({ message: 'Password updated' });
	} catch (e) {
		next(e);
	}
}


