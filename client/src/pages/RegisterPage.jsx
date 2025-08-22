import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function RegisterPage() {
	const { register } = useAuth();
	const navigate = useNavigate();
	const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
	const [error, setError] = useState(null);

	function update(k, v) {
		setForm((f) => ({ ...f, [k]: v }));
	}

	async function onSubmit(e) {
		e.preventDefault();
		try {
			await register(form);
			navigate('/');
		} catch (e) {
			setError(e.response?.data || { message: 'Registration failed' });
		}
	}

	return (
		<form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 500 }}>
			<h2>Register</h2>
			{error && (
				<div style={{ color: 'red' }}>
					{Array.isArray(error?.errors)
						? error.errors.map((er) => <div key={er.path || er.msg}>{er.msg}</div>)
						: error}
				</div>
			)}
			<input placeholder="Full Name (20-60)" value={form.name} onChange={(e) => update('name', e.target.value)} minLength={20} maxLength={60} required />
			<input placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} />
			<input placeholder="Address (max 400)" value={form.address} onChange={(e) => update('address', e.target.value)} maxLength={400} required />
			<input placeholder="Password (8-16, 1 uppercase, 1 special)" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} minLength={8} maxLength={16} pattern={'^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,16}$'} required />
			<button>Sign up</button>
		</form>
	);
}


