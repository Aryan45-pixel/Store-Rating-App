import StoresPage from '../StoresPage';

export default function UserDashboard() {
	return (
		<div>
			<h2>Normal User Dashboard</h2>
			<p style={{ marginBottom: 20, color: '#666' }}>
				Search and rate stores. View your submitted ratings and modify them as needed.
			</p>
			<StoresPage />
		</div>
	);
}
