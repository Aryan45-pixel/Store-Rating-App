import bcrypt from 'bcryptjs';
import User, { USER_ROLES } from './models/User.js';

export default async function seedAdminUser() {
	const email = process.env.ADMIN_EMAIL;
	const password = process.env.ADMIN_PASSWORD;
	const name = process.env.ADMIN_NAME || 'System Administrator Default Name';
	const address = process.env.ADMIN_ADDRESS || '';
	if (!email || !password) return; // seeding disabled unless provided
	const existing = await User.findOne({ email });
	if (existing) return;
	const passwordHash = await bcrypt.hash(password, 10);
	await User.create({ name, email, address, passwordHash, role: USER_ROLES.ADMIN });
	console.log('Seeded admin user:', email);
}


