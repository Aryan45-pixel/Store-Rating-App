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
			setError(e.response?.data?.message || 'Registration failed');
		}
	}

	return (
		<form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 500 }}>
			<h2>Register</h2>
			{error && <div style={{ color: 'red' }}>{error}</div>}
			<input placeholder="Full Name (20-60)" value={form.name} onChange={(e) => update('name', e.target.value)} />
			<input placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} />
			<input placeholder="Address (<=400)" value={form.address} onChange={(e) => update('address', e.target.value)} />
			<input placeholder="Password (8-16, 1 uppercase, 1 special)" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} />
			<button>Sign up</button>
		</form>
	);
}


