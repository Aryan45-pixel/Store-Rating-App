import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function requireAuth(req, res, next) {
	const authHeader = req.headers.authorization || '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
	if (!token) return res.status(401).json({ message: 'Unauthorized' });
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwt');
		req.userId = payload.sub;
		req.userRole = payload.role;
		next();
	} catch (e) {
		return res.status(401).json({ message: 'Invalid token' });
	}
}

export function requireRoles(...roles) {
	return async (req, res, next) => {
		if (!req.userId) return res.status(401).json({ message: 'Unauthorized' });
		try {
			const user = await User.findById(req.userId);
			if (!user) return res.status(401).json({ message: 'Unauthorized' });
			if (!roles.includes(user.role)) return res.status(403).json({ message: 'Forbidden' });
			next();
		} catch (e) {
			next(e);
		}
	};
}


