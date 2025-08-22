import bcrypt from 'bcryptjs';
import User, { USER_ROLES } from '../models/User.js';

export async function createUser(req, res, next) {
	try {
		const { name, email, address, password, role } = req.body;
		if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already used' });
		const passwordHash = await bcrypt.hash(password, 10);
		const user = await User.create({ name, email, address, passwordHash, role });
		res.status(201).json(user);
	} catch (e) {
		next(e);
	}
}

export async function listUsers(req, res, next) {
	try {
		const { name, email, address, role, sort = 'createdAt', order = 'desc' } = req.query;
		const query = {};
		if (name) query.name = new RegExp(name, 'i');
		if (email) query.email = new RegExp(email, 'i');
		if (address) query.address = new RegExp(address, 'i');
		if (role) query.role = role;
		const users = await User.find(query).sort({ [sort]: order === 'asc' ? 1 : -1 });
		res.json(users);
	} catch (e) {
		next(e);
	}
}

export async function getUser(req, res, next) {
	try {
		const user = await User.findById(req.params.id).populate('store');
		if (!user) return res.status(404).json({ message: 'Not found' });
		res.json(user);
	} catch (e) {
		next(e);
	}
}

export { USER_ROLES };


