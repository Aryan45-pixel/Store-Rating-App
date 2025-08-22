import { useEffect, useMemo, useState } from 'react';
import api from '../api';
import { useAuth } from '../auth/AuthContext';

export default function StoresPage() {
	const [stores, setStores] = useState([]);
	const [q, setQ] = useState({ name: '', address: '' });
	const { user } = useAuth();

	async function load() {
		const { data } = await api.get('/stores', { params: { ...q } });
		setStores(data);
	}

	useEffect(() => {
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div>
			<h2>Stores</h2>
			<div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
				<input placeholder="Search name" value={q.name} onChange={(e) => setQ({ ...q, name: e.target.value })} />
				<input placeholder="Search address" value={q.address} onChange={(e) => setQ({ ...q, address: e.target.value })} />
				<button onClick={load}>Search</button>
			</div>
			<table border="1" cellPadding="6">
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Address</th>
						<th>Avg, Rating</th>
						<th>My Rating</th>
						<th>Action</th>
					</tr>
				</thead>
				<tbody>
					{stores.map((s) => (
						<StoreRow key={s._id} store={s} canRate={!!user} />
					))}
				</tbody>
			</table>
		</div>
	);
}

function StoreRow({ store, canRate }) {
	const [myRating, setMyRating] = useState(null);
    const average = useMemo(() => Number(store.averageRating || 0), [store.averageRating]);

	useEffect(() => {
		let mounted = true;
		(async () => {
			try {
				const { data } = await api.get(`/ratings/${store._id}/my`);
				if (mounted) setMyRating(data?.score || null);
			} catch {}
		})();
		return () => (mounted = false);
	}, [store._id]);

	async function submit(score) {
		await api.post('/ratings', { storeId: store._id, score });
		setMyRating(score);
	}

	return (
		<tr>
			<td>{store.name}</td>
			<td>{store.email}</td>
			<td>{store.address}</td>
			<td>
				<StarRating value={average} readOnly />
			</td>
			<td>
				{myRating ? <StarRating value={myRating} readOnly /> : '-'}
			</td>
			<td>
				{canRate && (
					<StarRating value={myRating || 0} onChange={(v) => submit(v)} />
				)}
			</td>
		</tr>
	);
}

function Star({ filled, onClick }) {
    return (
        <span
            onClick={onClick}
            style={{
                cursor: onClick ? 'pointer' : 'default',
                color: filled ? '#f59e0b' : '#cbd5e1',
                fontSize: 18,
                marginRight: 4,
            }}
        >
            ★
        </span>
    );
}

function StarRating({ value = 0, onChange, readOnly = false }) {
    const rounded = Math.round(value);
    return (
        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
            {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} filled={i <= rounded} onClick={readOnly ? undefined : () => onChange?.(i)} />
            ))}
            {!readOnly && <span style={{ marginLeft: 8, color: '#64748b' }}>{value ? `${value}/5` : ''}</span>}
        </div>
    );
}


