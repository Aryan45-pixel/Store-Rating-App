import { useEffect, useState } from 'react';
import api from '../../api';
import { useAuth } from '../../auth/AuthContext';

export default function OwnerDashboard() {
	const { user } = useAuth();
	const [storeId, setStoreId] = useState('');
	const [stores, setStores] = useState([]);
	const [data, setData] = useState({ ratings: [], average: 0 });

	useEffect(() => {
		(async () => {
			if (!user?.id) return;
			try {
				const { data } = await api.get('/stores', { params: { ownerId: user.id } });
				setStores(data);
				if (data[0]) setStoreId(data[0]._id);
			} catch (error) {
				console.error('Error loading stores:', error);
			}
		})();
	}, [user?.id]);

	useEffect(() => {
		if (!storeId) return;
		(async () => {
			try {
				const { data } = await api.get(`/stores/${storeId}/ratings`);
				setData(data);
			} catch (error) {
				console.error('Error loading ratings:', error);
			}
		})();
	}, [storeId]);

	const selectedStore = stores.find(s => s._id === storeId);

	return (
		<div>
			<h2>Store Owner Dashboard</h2>
			
			{/* Store Selection */}
			<div style={{ marginBottom: 24 }}>
				<label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
					Select Your Store:
				</label>
				<select 
					value={storeId} 
					onChange={(e) => setStoreId(e.target.value)}
					style={{ padding: 8, borderRadius: 4, border: '1px solid #ddd', minWidth: 200 }}
				>
					{stores.map((s) => (
						<option key={s._id} value={s._id}>
							{s.name}
						</option>
					))}
				</select>
			</div>

			{/* Average Rating Display */}
			{selectedStore && (
				<div style={{ 
					marginBottom: 24, 
					padding: 20, 
					backgroundColor: '#f8f9fa', 
					borderRadius: 8, 
					textAlign: 'center' 
				}}>
					<h3 style={{ margin: 0, color: '#007bff' }}>Store: {selectedStore.name}</h3>
					<div style={{ fontSize: 24, fontWeight: 'bold', color: '#28a745', marginTop: 8 }}>
						Average Rating: {data.average ? `${data.average.toFixed(1)}/5` : 'No ratings yet'}
					</div>
					<div style={{ color: '#666', marginTop: 4 }}>
						{data.ratings.length} rating{data.ratings.length !== 1 ? 's' : ''} submitted
					</div>
				</div>
			)}

			{/* Users who submitted ratings */}
			<h3>Users Who Submitted Ratings</h3>
			{data.ratings.length > 0 ? (
				<table border="1" cellPadding="6" style={{ width: '100%' }}>
					<thead>
						<tr>
							<th>User Name</th>
							<th>Email</th>
							<th>Rating Score</th>
							<th>Date</th>
						</tr>
					</thead>
					<tbody>
						{data.ratings.map((r) => (
							<tr key={r._id}>
								<td>{r.user?.name || 'Unknown User'}</td>
								<td>{r.user?.email || 'No email'}</td>
								<td>
									<span style={{ 
										color: r.score >= 4 ? '#28a745' : r.score >= 3 ? '#ffc107' : '#dc3545',
										fontWeight: 'bold'
									}}>
										{r.score}/5
									</span>
								</td>
								<td>{new Date(r.createdAt).toLocaleDateString()}</td>
							</tr>
						))}
					</tbody>
				</table>
			) : (
				<div style={{ 
					padding: 20, 
					textAlign: 'center', 
					color: '#666', 
					backgroundColor: '#f8f9fa', 
					borderRadius: 8 
				}}>
					No ratings submitted yet for this store.
				</div>
			)}
		</div>
	);
}


