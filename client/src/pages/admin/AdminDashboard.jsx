import { useEffect, useMemo, useState } from 'react';
import api from '../../api';

export default function AdminDashboard() {
	const [stats, setStats] = useState({ users: 0, stores: 0, ratings: 0 });
	const [users, setUsers] = useState([]);
	const [stores, setStores] = useState([]);
	const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });

	async function load() {
		const [storesRes, usersRes] = await Promise.all([
			api.get('/stores'),
			api.get('/users', { params: filters })
		]);
		setStores(storesRes.data);
		setUsers(usersRes.data);
		setStats({ users: usersRes.data.length, stores: storesRes.data.length, ratings: storesRes.data.reduce((s, st) => s + (st.ratingsCount || 0), 0) });
	}

	useEffect(() => {
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div>
			<h2>Admin Dashboard</h2>
			<div style={{ display: 'flex', gap: 12 }}>
				<div>Total Users: {stats.users}</div>
				<div>Total Stores: {stats.stores}</div>
				<div>Total Ratings: {stats.ratings}</div>
			</div>

			<h3>Users</h3>
			<div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
				<input placeholder="Name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
				<input placeholder="Email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
				<input placeholder="Address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
				<select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
					<option value="">All Roles</option>
					<option value="ADMIN">ADMIN</option>
					<option value="USER">USER</option>
					<option value="OWNER">OWNER</option>
				</select>
				<button onClick={load}>Apply</button>
			</div>
			<table border="1" cellPadding="6">
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Address</th>
						<th>Role</th>
					</tr>
				</thead>
				<tbody>
					{users.map((u) => (
						<tr key={u._id}>
							<td>{u.name}</td>
							<td>{u.email}</td>
							<td>{u.address}</td>
							<td>{u.role}</td>
						</tr>
					))}
				</tbody>
			</table>

			<h3>Stores</h3>
			<table border="1" cellPadding="6">
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Address</th>
						<th>Rating</th>
					</tr>
				</thead>
				<tbody>
					{stores.map((s) => (
						<tr key={s._id}>
							<td>{s.name}</td>
							<td>{s.email}</td>
							<td>{s.address}</td>
							<td>{s.averageRating || 0}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}


