import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState(null);

	async function onSubmit(e) {
		e.preventDefault();
		try {
			await login(email, password);
			navigate('/');
		} catch (e) {
			setError(e.response?.data?.message || 'Login failed');
		}
	}

	return (
		<form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
			<h2>Login</h2>
			{error && <div style={{ color: 'red' }}>{error}</div>}
			<input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
			<input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
			<button>Login</button>
		</form>
	);
}


