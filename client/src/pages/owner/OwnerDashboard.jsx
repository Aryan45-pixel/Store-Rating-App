import { useEffect, useState } from 'react';
import api from '../../api';

export default function OwnerDashboard() {
	const [storeId, setStoreId] = useState('');
	const [stores, setStores] = useState([]);
	const [data, setData] = useState({ ratings: [], average: 0 });

	useEffect(() => {
		(async () => {
			const { data } = await api.get('/stores');
			setStores(data);
			if (data[0]) setStoreId(data[0]._id);
		})();
	}, []);

	useEffect(() => {
		if (!storeId) return;
		(async () => {
			const { data } = await api.get(`/stores/${storeId}/ratings`);
			setData(data);
		})();
	}, [storeId]);

	return (
		<div>
			<h2>Owner Dashboard</h2>
			<select value={storeId} onChange={(e) => setStoreId(e.target.value)}>
				{stores.map((s) => (
					<option key={s._id} value={s._id}>
						{s.name}
					</option>
				))}
			</select>
			<div>Average rating: {data.average}</div>
			<table border="1" cellPadding="6">
				<thead>
					<tr>
						<th>User</th>
						<th>Email</th>
						<th>Score</th>
					</tr>
				</thead>
				<tbody>
					{data.ratings.map((r) => (
						<tr key={r._id}>
							<td>{r.user?.name}</td>
							<td>{r.user?.email}</td>
							<td>{r.score}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}


