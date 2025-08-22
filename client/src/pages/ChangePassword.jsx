import { useState } from 'react';
import api from '../api';

export default function ChangePassword() {
	const [currentPassword, setCurrentPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [msg, setMsg] = useState('');
	const [err, setErr] = useState('');

	async function onSubmit(e) {
		e.preventDefault();
		setMsg('');
		setErr('');
		try {
			await api.post('/auth/change-password', { currentPassword, newPassword });
			setMsg('Password updated');
			setCurrentPassword('');
			setNewPassword('');
		} catch (e) {
			setErr(e.response?.data?.message || 'Failed');
		}
	}

	return (
		<form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
			<h3>Change Password</h3>
			{msg && <div style={{ color: 'green' }}>{msg}</div>}
			{err && <div style={{ color: 'red' }}>{err}</div>}
			<input placeholder="Current password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
			<input placeholder="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
			<button>Update</button>
		</form>
	);
}


