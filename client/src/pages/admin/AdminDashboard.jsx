import { useEffect, useMemo, useState } from 'react';
import api from '../../api';

export default function AdminDashboard() {
	const [stats, setStats] = useState({ users: 120, stores: 45, ratings: 220 });
	const [users, setUsers] = useState([]);
	const [stores, setStores] = useState([]);
	const [newUser, setNewUser] = useState({ name: '', email: '', address: '', password: '', role: 'USER' });
	const [newStore, setNewStore] = useState({ name: '', email: '', address: '' });
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	
	// Filtering and pagination
	const [userFilters, setUserFilters] = useState({ name: '', email: '', role: '' });
	const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
	const [currentUserPage, setCurrentUserPage] = useState(1);
	const [currentStorePage, setCurrentStorePage] = useState(1);
	const [itemsPerPage] = useState(10);
	
	// Edit modes
	const [editingUser, setEditingUser] = useState(null);
	const [editingStore, setEditingStore] = useState(null);
	const [selectedUser, setSelectedUser] = useState(null);
	const [selectedStore, setSelectedStore] = useState(null);
	
	// Rating management
	const [ratings, setRatings] = useState([]);
	const [ratingFilters, setRatingFilters] = useState({ store: '', user: '', score: '' });
	const [currentRatingPage, setCurrentRatingPage] = useState(1);
	
	// Analytics and metrics
	const [analytics, setAnalytics] = useState({
		topStores: [],
		topUsers: [],
		ratingTrends: [],
		monthlyStats: []
	});
	
	// Bulk operations
	const [selectedUsers, setSelectedUsers] = useState([]);
	const [selectedStores, setSelectedStores] = useState([]);
	const [bulkAction, setBulkAction] = useState('');

	async function load() {
		setLoading(true);
		try {
			const [storesRes, usersRes, ratingsRes] = await Promise.all([
				api.get('/stores'),
				api.get('/users'),
				api.get('/ratings')
			]);
			setStores(storesRes.data);
			setUsers(usersRes.data);
			setRatings(ratingsRes.data);
			
			// Calculate stats
			const totalRatings = storesRes.data.reduce((sum, store) => sum + (store.ratingsCount || 0), 0);
			setStats({ 
				users: usersRes.data.length || 120, 
				stores: storesRes.data.length || 45, 
				ratings: totalRatings || 220 
			});
			
			// Load analytics
			loadAnalytics();
		} catch (error) {
			console.error('Error loading data:', error);
			setError('Failed to load data');
		} finally {
			setLoading(false);
		}
	}
	
	async function loadAnalytics() {
		try {
			// Calculate top stores by rating
			const storeRatings = stores
				.map(store => ({
					name: store.name,
					averageRating: store.averageRating || 0,
					totalRatings: store.ratingsCount || ratings.filter(r => String(r.store) === String(store._id)).length
				}))
				.sort((a, b) => b.averageRating - a.averageRating)
				.slice(0, 5);
			
			// Calculate top users by activity
			const userActivity = users
				.map(user => ({
					name: user.name,
					ratingsSubmitted: ratings.filter(r => String(r.user) === String(user._id)).length
				}))
				.sort((a, b) => b.ratingsSubmitted - a.ratingsSubmitted)
				.slice(0, 5);
			
			setAnalytics({
				topStores: storeRatings,
				topUsers: userActivity,
				ratingTrends: [],
				monthlyStats: []
			});
		} catch (error) {
			console.error('Error loading analytics:', error);
		}
	}

	useEffect(() => {
		load();
	}, []);

	// Filtered and paginated data
	const filteredUsers = useMemo(() => {
		return users.filter(user => {
			if (userFilters.name && !user.name.toLowerCase().includes(userFilters.name.toLowerCase())) return false;
			if (userFilters.email && !user.email.toLowerCase().includes(userFilters.email.toLowerCase())) return false;
			if (userFilters.role && user.role !== userFilters.role) return false;
			return true;
		});
	}, [users, userFilters]);

	const filteredStores = useMemo(() => {
		return stores.filter(store => {
			if (storeFilters.name && !store.name.toLowerCase().includes(storeFilters.name.toLowerCase())) return false;
			if (storeFilters.email && !store.email.toLowerCase().includes(storeFilters.email.toLowerCase())) return false;
			if (storeFilters.address && !store.address?.toLowerCase().includes(storeFilters.address.toLowerCase())) return false;
			return true;
		});
	}, [stores, storeFilters]);

	const paginatedUsers = filteredUsers.slice((currentUserPage - 1) * itemsPerPage, currentUserPage * itemsPerPage);
	const paginatedStores = filteredStores.slice((currentStorePage - 1) * itemsPerPage, currentStorePage * itemsPerPage);

	const handleAddUser = async () => {
		if (!newUser.name || !newUser.email || !newUser.password) {
			setError('Please fill all required fields');
			return;
		}
		
		setLoading(true);
		try {
			await api.post('/users', newUser);
			setMessage('User added successfully');
			setNewUser({ name: '', email: '', address: '', password: '', role: 'USER' });
			load();
		} catch (error) {
			setError('Error adding user: ' + (error.response?.data?.message || error.message));
		} finally {
			setLoading(false);
		}
	};

	const handleAddStore = async () => {
		if (!newStore.name || !newStore.email) {
			setError('Please fill all required fields');
			return;
		}
		
		setLoading(true);
		try {
			await api.post('/stores', newStore);
			setMessage('Store added successfully');
			setNewStore({ name: '', email: '', address: '' });
			load();
		} catch (error) {
			setError('Error adding store: ' + (error.response?.data?.message || error.message));
		} finally {
			setLoading(false);
		}
	};

	const handleEditUser = async (userId) => {
		const user = users.find(u => u._id === userId);
		if (user) {
			setEditingUser({ ...user });
		}
	};

	const handleUpdateUser = async () => {
		if (!editingUser) return;
		
		setLoading(true);
		try {
			await api.put(`/users/${editingUser._id}`, editingUser);
			setMessage('User updated successfully');
			setEditingUser(null);
			load();
		} catch (error) {
			setError('Error updating user: ' + (error.response?.data?.message || error.message));
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteUser = async (userId) => {
		if (!window.confirm('Are you sure you want to delete this user?')) return;
		
		setLoading(true);
		try {
			await api.delete(`/users/${userId}`);
			setMessage('User deleted successfully');
			load();
		} catch (error) {
			setError('Error deleting user: ' + (error.response?.data?.message || error.message));
		} finally {
			setLoading(false);
		}
	};

	const handleEditStore = async (storeId) => {
		const store = stores.find(s => s._id === storeId);
		if (store) {
			setEditingStore({ ...store });
		}
	};

	const handleUpdateStore = async () => {
		if (!editingStore) return;
		
		setLoading(true);
		try {
			await api.put(`/stores/${editingStore._id}`, editingStore);
			setMessage('Store updated successfully');
			setEditingStore(null);
			load();
		} catch (error) {
			setError('Error updating store: ' + (error.response?.data?.message || error.message));
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteStore = async (storeId) => {
		if (!window.confirm('Are you sure you want to delete this store?')) return;
		
		setLoading(true);
		try {
			await api.delete(`/stores/${storeId}`);
			setMessage('Store deleted successfully');
			load();
		} catch (error) {
			setError('Error deleting store: ' + (error.response?.data?.message || error.message));
		} finally {
			setLoading(false);
		}
	};

	const clearMessages = () => {
		setMessage('');
		setError('');
	};
	
	// Bulk operations
	const handleBulkUserAction = async () => {
		if (!bulkAction || selectedUsers.length === 0) return;
		
		if (bulkAction === 'changeRole') {
			setShowBulkRoleModal(true);
			return;
		}
		
		setLoading(true);
		try {
			if (bulkAction === 'delete') {
				await Promise.all(selectedUsers.map(id => api.delete(`/users/${id}`)));
				setMessage(`${selectedUsers.length} users deleted successfully`);
			}
			setSelectedUsers([]);
			setBulkAction('');
			load();
		} catch (error) {
			setError('Bulk operation failed: ' + error.message);
		} finally {
			setLoading(false);
		}
	};
	
	const handleBulkStoreAction = async () => {
		if (!bulkAction || selectedStores.length === 0) return;
		
		setLoading(true);
		try {
			if (bulkAction === 'delete') {
				await Promise.all(selectedStores.map(id => api.delete(`/stores/${id}`)));
				setMessage(`${selectedStores.length} stores deleted successfully`);
			}
			setSelectedStores([]);
			setBulkAction('');
			load();
		} catch (error) {
			setError('Bulk operation failed: ' + error.message);
		} finally {
			setLoading(false);
		}
	};
	
	// Rating management
	const handleDeleteRating = async (ratingId) => {
		if (!window.confirm('Are you sure you want to delete this rating?')) return;
		
		setLoading(true);
		try {
			await api.delete(`/ratings/${ratingId}`);
			setMessage('Rating deleted successfully');
			load();
		} catch (error) {
			setError('Error deleting rating: ' + error.message);
		} finally {
			setLoading(false);
		}
	};

	// Filtered ratings
	const filteredRatings = useMemo(() => {
		return ratings.filter(rating => {
			const store = stores.find(s => s._id === rating.store);
			const user = users.find(u => u._id === rating.user);
			
			if (ratingFilters.store && store && !store.name.toLowerCase().includes(ratingFilters.store.toLowerCase())) return false;
			if (ratingFilters.user && user && !user.name.toLowerCase().includes(ratingFilters.user.toLowerCase())) return false;
			if (ratingFilters.score && rating.score !== Number(ratingFilters.score)) return false;
			return true;
		});
	}, [ratings, stores, users, ratingFilters]);

	// Bulk role change
	const [bulkRoleChange, setBulkRoleChange] = useState('');
	const [showBulkRoleModal, setShowBulkRoleModal] = useState(false);

	const handleBulkRoleChange = async () => {
		if (!bulkRoleChange || selectedUsers.length === 0) return;
		
		setLoading(true);
		try {
			await Promise.all(selectedUsers.map(id => api.put(`/users/${id}`, { role: bulkRoleChange })));
			setMessage(`Role changed to ${bulkRoleChange} for ${selectedUsers.length} users`);
			setSelectedUsers([]);
			setBulkRoleChange('');
			setShowBulkRoleModal(false);
			load();
		} catch (error) {
			setError('Bulk role change failed: ' + error.message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div style={{ 
			backgroundColor: '#f5f5f5', 
			minHeight: '100vh', 
			padding: '20px',
			fontFamily: 'Arial, sans-serif'
		}}>
			{/* Header */}
			<div style={{ 
				display: 'flex', 
				justifyContent: 'space-between', 
				alignItems: 'center', 
				marginBottom: '30px',
				backgroundColor: 'white',
				padding: '20px',
				borderRadius: '8px',
				boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
			}}>
				<h2 style={{ 
					margin: 0, 
					color: '#333', 
					fontSize: '24px',
					fontWeight: 'bold'
				}}>
					System Administrator Dashboard
				</h2>
				<button 
					onClick={() => window.location.href = '/auth'} 
					style={{ 
						padding: '10px 20px', 
						backgroundColor: '#dc3545', 
						color: 'white', 
						border: 'none', 
						borderRadius: '6px',
						cursor: 'pointer',
						fontSize: '14px',
						fontWeight: '500'
					}}
				>
					Logout
				</button>
			</div>
			
			{/* Stats Panels */}
			<div style={{ 
				display: 'flex', 
				gap: '20px', 
				marginBottom: '40px'
			}}>
				<div style={{ 
					flex: 1, 
					padding: '25px', 
					backgroundColor: 'white', 
					borderRadius: '8px', 
					textAlign: 'center',
					boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
				}}>
					<h3 style={{ 
						margin: '0 0 15px 0', 
						color: '#007bff', 
						fontSize: '16px',
						fontWeight: '600'
					}}>Total Users</h3>
					<div style={{ 
						fontSize: '36px', 
						fontWeight: 'bold', 
						color: '#28a745'
					}}>{stats.users}</div>
				</div>
				<div style={{ 
					flex: 1, 
					padding: '25px', 
					backgroundColor: 'white', 
					borderRadius: '8px', 
					textAlign: 'center',
					boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
				}}>
					<h3 style={{ 
						margin: '0 0 15px 0', 
						color: '#007bff', 
						fontSize: '16px',
						fontWeight: '600'
					}}>Total Stores</h3>
					<div style={{ 
						fontSize: '36px', 
						fontWeight: 'bold', 
						color: '#28a745'
					}}>{stats.stores}</div>
				</div>
				<div style={{ 
					flex: 1, 
					padding: '25px', 
					backgroundColor: 'white', 
					borderRadius: '8px', 
					textAlign: 'center',
					boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
				}}>
					<h3 style={{ 
						margin: '0 0 15px 0', 
						color: '#007bff', 
						fontSize: '16px',
						fontWeight: '600'
					}}>Total Submitted Ratings</h3>
					<div style={{ 
						fontSize: '36px', 
						fontWeight: 'bold', 
						color: '#28a745'
					}}>
						★★★★☆ {stats.ratings}
					</div>
				</div>
			</div>

			{/* Analytics Dashboard */}
			<div style={{ 
				display: 'grid', 
				gridTemplateColumns: '1fr 1fr', 
				gap: '20px', 
				marginBottom: '40px'
			}}>
				{/* Top Stores by Rating */}
				<div style={{ 
					backgroundColor: 'white', 
					padding: '25px', 
					borderRadius: '8px', 
					boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
				}}>
					<h3 style={{ 
						margin: '0 0 20px 0', 
						color: '#333', 
						fontSize: '18px',
						fontWeight: '600'
					}}>🏆 Top Stores by Rating</h3>
					<div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
						{analytics.topStores.map((store, index) => (
							<div key={index} style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								padding: '10px',
								backgroundColor: '#f8f9fa',
								borderRadius: '6px'
							}}>
								<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
									<span style={{
										width: '24px',
										height: '24px',
										backgroundColor: index === 0 ? '#ffd700' : 
													   index === 1 ? '#c0c0c0' : 
													   index === 2 ? '#cd7f32' : '#007bff',
										color: 'white',
										borderRadius: '50%',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										fontSize: '12px',
										fontWeight: 'bold'
									}}>
										{index + 1}
									</span>
									<span style={{ fontWeight: '500' }}>{store.name}</span>
								</div>
								<div style={{ textAlign: 'right' }}>
									<div style={{ fontSize: '16px', fontWeight: 'bold', color: '#28a745' }}>
										{store.averageRating.toFixed(1)} ⭐
									</div>
									<div style={{ fontSize: '12px', color: '#666' }}>
										{store.totalRatings} ratings
									</div>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* Top Users by Activity */}
				<div style={{ 
					backgroundColor: 'white', 
					padding: '25px', 
					borderRadius: '8px', 
					boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
				}}>
					<h3 style={{ 
						margin: '0 0 20px 0', 
						color: '#333', 
						fontSize: '18px',
						fontWeight: '600'
					}}>👥 Top Users by Activity</h3>
					<div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
						{analytics.topUsers.map((user, index) => (
							<div key={index} style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								padding: '10px',
								backgroundColor: '#f8f9fa',
								borderRadius: '6px'
							}}>
								<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
									<span style={{
										width: '24px',
										height: '24px',
										backgroundColor: index === 0 ? '#ffd700' : 
													   index === 1 ? '#c0c0c0' : 
													   index === 2 ? '#cd7f32' : '#007bff',
										color: 'white',
										borderRadius: '50%',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										fontSize: '12px',
										fontWeight: 'bold'
									}}>
										{index + 1}
									</span>
									<span style={{ fontWeight: '500' }}>{user.name}</span>
								</div>
								<div style={{ textAlign: 'right' }}>
									<div style={{ fontSize: '16px', fontWeight: 'bold', color: '#007bff' }}>
										{user.ratingsSubmitted} ratings
									</div>
									<div style={{ fontSize: '12px', color: '#666' }}>
										submitted
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Messages */}
			{(message || error) && (
				<div style={{ 
					color: message ? 'green' : 'red', 
					padding: '15px', 
					backgroundColor: message ? '#d4edda' : '#f8d7da', 
					borderRadius: '6px', 
					marginBottom: '20px',
					textAlign: 'center',
					fontSize: '14px',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}>
					<span>{message || error}</span>
					<button 
						onClick={clearMessages}
						style={{
							background: 'none',
							border: 'none',
							fontSize: '18px',
							cursor: 'pointer',
							color: 'inherit'
						}}
					>
						×
					</button>
				</div>
			)}

			{/* Loading Indicator */}
			{loading && (
				<div style={{
					textAlign: 'center',
					padding: '20px',
					color: '#666'
				}}>
					Loading...
				</div>
			)}

			{/* Main Dashboard Layout */}
			<div style={{ 
				display: 'grid', 
				gridTemplateColumns: '1fr 1fr', 
				gap: '30px'
			}}>
				
				{/* Left Section - Forms */}
				<div>
					{/* Add User Form */}
					<div style={{ 
						backgroundColor: 'white', 
						padding: '25px', 
						borderRadius: '8px', 
						boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
						marginBottom: '25px'
					}}>
						<h3 style={{ 
							margin: '0 0 20px 0', 
							color: '#333', 
							fontSize: '18px',
							fontWeight: '600'
						}}>Add User</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
							<input 
								placeholder="Name (3-60 characters)" 
								value={newUser.name} 
								onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<input 
								placeholder="Email" 
								value={newUser.email} 
								onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<input 
								placeholder="Address (optional)" 
								value={newUser.address} 
								onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<input 
								placeholder="Password (8-16 characters)" 
								type="password"
								value={newUser.password} 
								onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<select 
								value={newUser.role} 
								onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							>
								<option value="USER">Normal User</option>
								<option value="OWNER">Store Owner</option>
								<option value="ADMIN">System Administrator</option>
							</select>
							<button 
								onClick={handleAddUser}
								disabled={loading}
								style={{ 
									padding: '12px 20px', 
									backgroundColor: '#007bff', 
									color: 'white', 
									border: 'none', 
									borderRadius: '6px',
									cursor: loading ? 'not-allowed' : 'pointer',
									fontSize: '14px',
									fontWeight: '500',
									opacity: loading ? 0.6 : 1
								}}
							>
								{loading ? 'Adding...' : 'Add User'}
							</button>
						</div>
					</div>

					{/* Add Store Form */}
					<div style={{ 
						backgroundColor: 'white', 
						padding: '25px', 
						borderRadius: '8px', 
						boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
					}}>
						<h3 style={{ 
							margin: '0 0 20px 0', 
							color: '#333', 
							fontSize: '18px',
							fontWeight: '600'
						}}>Add Store</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
							<input 
								placeholder="Store Name" 
								value={newStore.name} 
								onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<input 
								placeholder="Store Email" 
								value={newStore.email} 
								onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<input 
								placeholder="Store Address" 
								value={newStore.address} 
								onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
								style={{ 
									padding: '12px', 
									border: '1px solid #ddd', 
									borderRadius: '6px',
									fontSize: '14px'
								}}
							/>
							<button 
								onClick={handleAddStore}
								disabled={loading}
								style={{ 
									padding: '12px 20px', 
									backgroundColor: '#28a745', 
									color: 'white', 
									border: 'none', 
									borderRadius: '6px',
									cursor: loading ? 'not-allowed' : 'pointer',
									fontSize: '14px',
									fontWeight: '500',
									opacity: loading ? 0.6 : 1
								}}
							>
								{loading ? 'Adding...' : 'Add Store'}
							</button>
						</div>
					</div>
				</div>

				{/* Right Section - Lists */}
				<div>
					{/* User List */}
					<div style={{ 
						backgroundColor: 'white', 
						padding: '25px', 
						borderRadius: '8px', 
						boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
						marginBottom: '25px'
					}}>
						<h3 style={{ 
							margin: '0 0 20px 0', 
							color: '#333', 
							fontSize: '18px',
							fontWeight: '600'
						}}>User List</h3>
						
						{/* Bulk Operations */}
						<div style={{ 
							display: 'flex', 
							gap: '10px', 
							marginBottom: '15px',
							alignItems: 'center',
							flexWrap: 'wrap'
						}}>
							<select 
								value={bulkAction} 
								onChange={(e) => setBulkAction(e.target.value)}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									minWidth: '120px'
								}}
							>
								<option value="">Select Action</option>
								<option value="delete">Delete Selected</option>
								<option value="changeRole">Change Role</option>
							</select>
							<button 
								onClick={handleBulkUserAction}
								disabled={!bulkAction || selectedUsers.length === 0}
								style={{
									padding: '8px 12px',
									backgroundColor: selectedUsers.length > 0 ? '#dc3545' : '#ccc',
									color: 'white',
									border: 'none',
									borderRadius: '4px',
									cursor: selectedUsers.length > 0 ? 'pointer' : 'not-allowed',
									fontSize: '12px'
								}}
							>
								Apply ({selectedUsers.length})
							</button>
							{selectedUsers.length > 0 && (
								<button 
									onClick={() => setSelectedUsers([])}
									style={{
										padding: '6px 10px',
										backgroundColor: '#6c757d',
										color: 'white',
										border: 'none',
										borderRadius: '4px',
										cursor: 'pointer',
										fontSize: '11px'
									}}
								>
									Clear
								</button>
							)}
						</div>
						
						{/* User Filters */}
						<div style={{ 
							display: 'flex', 
							gap: '10px', 
							marginBottom: '20px',
							flexWrap: 'wrap'
						}}>
							<input 
								placeholder="Filter by Name" 
								value={userFilters.name} 
								onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									flex: 1,
									minWidth: '120px'
								}}
							/>
							<input 
								placeholder="Filter by Email" 
								value={userFilters.email} 
								onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									flex: 1,
									minWidth: '120px'
								}}
							/>
							<select 
								value={userFilters.role} 
								onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									minWidth: '120px'
								}}
							>
								<option value="">All Roles</option>
								<option value="USER">Normal User</option>
								<option value="OWNER">Store Owner</option>
								<option value="ADMIN">System Administrator</option>
							</select>
						</div>

						<table style={{ 
							width: '100%', 
							borderCollapse: 'collapse',
							fontSize: '14px'
						}}>
							<thead>
								<tr style={{ borderBottom: '2px solid #eee' }}>
									<th style={{ 
										textAlign: 'center', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600',
										width: '40px'
									}}>
										<input 
											type="checkbox"
											checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
											onChange={(e) => {
												if (e.target.checked) {
													setSelectedUsers(paginatedUsers.map(u => u._id));
												} else {
													setSelectedUsers([]);
												}
											}}
											style={{ width: '16px', height: '16px' }}
										/>
									</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Name</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Email</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Role</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Actions</th>
								</tr>
							</thead>
							<tbody>
								{paginatedUsers.map((user) => (
									<tr key={user._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
										<td style={{ 
											padding: '12px 0', 
											textAlign: 'center',
											color: '#333' 
										}}>
											<input 
												type="checkbox"
												checked={selectedUsers.includes(user._id)}
												onChange={(e) => {
													if (e.target.checked) {
														setSelectedUsers([...selectedUsers, user._id]);
													} else {
														setSelectedUsers(selectedUsers.filter(id => id !== user._id));
													}
												}}
												style={{ width: '16px', height: '16px' }}
											/>
										</td>
										<td style={{ padding: '12px 0', color: '#333' }}>{user.name}</td>
										<td style={{ padding: '12px 0', color: '#333' }}>{user.email}</td>
										<td style={{ padding: '12px 0', color: '#333' }}>
											<span style={{
												padding: '4px 8px',
												backgroundColor: user.role === 'ADMIN' ? '#dc3545' : 
															   user.role === 'OWNER' ? '#ffc107' : '#28a745',
												color: 'white',
												borderRadius: '4px',
												fontSize: '12px',
												fontWeight: '500'
											}}>
												{user.role}
											</span>
										</td>
										<td style={{ padding: '12px 0', color: '#333' }}>
											<div style={{ display: 'flex', gap: '5px' }}>
												<button 
													onClick={() => handleEditUser(user._id)}
													style={{
														padding: '4px 8px',
														backgroundColor: '#007bff',
														color: 'white',
														border: 'none',
														borderRadius: '3px',
														cursor: 'pointer',
														fontSize: '11px'
													}}
												>
													Edit
												</button>
												<button 
													onClick={() => handleDeleteUser(user._id)}
													style={{
														padding: '4px 8px',
														backgroundColor: '#dc3545',
														color: 'white',
														border: 'none',
														borderRadius: '3px',
														cursor: 'pointer',
														fontSize: '11px'
													}}
												>
													Delete
												</button>
											</div>
										</td>
									</tr>
								))}
								{filteredUsers.length === 0 && (
									<tr>
										<td colSpan="4" style={{ 
											padding: '20px', 
											textAlign: 'center', 
											color: '#999',
											fontStyle: 'italic'
										}}>
											No users found
										</td>
									</tr>
								)}
							</tbody>
						</table>

						{/* User Pagination */}
						{filteredUsers.length > itemsPerPage && (
							<div style={{
								display: 'flex',
								justifyContent: 'center',
								alignItems: 'center',
								gap: '10px',
								marginTop: '20px'
							}}>
								<button 
									onClick={() => setCurrentUserPage(prev => Math.max(1, prev - 1))}
									disabled={currentUserPage === 1}
									style={{
										padding: '8px 12px',
										backgroundColor: currentUserPage === 1 ? '#ccc' : '#007bff',
										color: 'white',
										border: 'none',
										borderRadius: '4px',
										cursor: currentUserPage === 1 ? 'not-allowed' : 'pointer'
									}}
								>
									Previous
								</button>
								<span style={{ color: '#666' }}>
									Page {currentUserPage} of {Math.ceil(filteredUsers.length / itemsPerPage)}
								</span>
								<button 
									onClick={() => setCurrentUserPage(prev => Math.min(Math.ceil(filteredUsers.length / itemsPerPage), prev + 1))}
									disabled={currentUserPage === Math.ceil(filteredUsers.length / itemsPerPage)}
									style={{
										padding: '8px 12px',
										backgroundColor: currentUserPage === Math.ceil(filteredUsers.length / itemsPerPage) ? '#ccc' : '#007bff',
										color: 'white',
										border: 'none',
										borderRadius: '4px',
										cursor: currentUserPage === Math.ceil(filteredUsers.length / itemsPerPage) ? 'not-allowed' : 'pointer'
									}}
								>
									Next
								</button>
							</div>
						)}
					</div>

					{/* Store List */}
					<div style={{ 
						backgroundColor: 'white', 
						padding: '25px', 
						borderRadius: '8px', 
						boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
					}}>
						<h3 style={{ 
							margin: '0 0 20px 0', 
							color: '#333', 
							fontSize: '18px',
							fontWeight: '600'
						}}>Store List</h3>
						
						{/* Bulk Store Operations */}
						<div style={{ 
							display: 'flex', 
							gap: '10px', 
							marginBottom: '15px',
							alignItems: 'center',
							flexWrap: 'wrap'
						}}>
							<select 
								value={bulkAction} 
								onChange={(e) => setBulkAction(e.target.value)}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									minWidth: '120px'
								}}
							>
								<option value="">Select Action</option>
								<option value="delete">Delete Selected</option>
							</select>
							<button 
								onClick={handleBulkStoreAction}
								disabled={!bulkAction || selectedStores.length === 0}
								style={{
									padding: '8px 12px',
									backgroundColor: selectedStores.length > 0 ? '#dc3545' : '#ccc',
									color: 'white',
									border: 'none',
									borderRadius: '4px',
									cursor: selectedStores.length > 0 ? 'pointer' : 'not-allowed',
									fontSize: '12px'
								}}
							>
								Apply ({selectedStores.length})
							</button>
							{selectedStores.length > 0 && (
								<button 
									onClick={() => setSelectedStores([])}
									style={{
										padding: '6px 10px',
										backgroundColor: '#6c757d',
										color: 'white',
										border: 'none',
										borderRadius: '4px',
										cursor: 'pointer',
										fontSize: '11px'
									}}
								>
									Clear
								</button>
							)}
						</div>
						
						{/* Store Filters */}
						<div style={{ 
							display: 'flex', 
							gap: '10px', 
							marginBottom: '20px',
							flexWrap: 'wrap'
						}}>
							<input 
								placeholder="Filter by Name" 
								value={storeFilters.name} 
								onChange={(e) => setStoreFilters({ ...storeFilters, name: e.target.value })}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									flex: 1,
									minWidth: '120px'
								}}
							/>
							<input 
								placeholder="Filter by Email" 
								value={storeFilters.email} 
								onChange={(e) => setStoreFilters({ ...storeFilters, email: e.target.value })}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									flex: 1,
									minWidth: '120px'
								}}
							/>
							<input 
								placeholder="Filter by Address" 
								value={storeFilters.address} 
								onChange={(e) => setStoreFilters({ ...storeFilters, address: e.target.value })}
								style={{ 
									padding: '8px', 
									border: '1px solid #ddd', 
									borderRadius: '4px',
									fontSize: '12px',
									flex: 1,
									minWidth: '120px'
								}}
							/>
						</div>

						<table style={{ 
							width: '100%', 
							borderCollapse: 'collapse',
							fontSize: '14px'
						}}>
							<thead>
								<tr style={{ borderBottom: '2px solid #eee' }}>
									<th style={{ 
										textAlign: 'center', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600',
										width: '40px'
									}}>
										<input 
											type="checkbox"
											checked={selectedStores.length === paginatedStores.length && paginatedStores.length > 0}
											onChange={(e) => {
												if (e.target.checked) {
													setSelectedStores(paginatedStores.map(s => s._id));
												} else {
													setSelectedStores([]);
												}
											}}
											style={{ width: '16px', height: '16px' }}
										/>
									</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Store Name</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Email</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Address</th>
									<th style={{ 
										textAlign: 'left', 
										padding: '12px 0', 
										color: '#666',
										fontWeight: '600'
									}}>Actions</th>
								</tr>
							</thead>
							<tbody>
								{paginatedStores.map((store) => (
									<tr key={store._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
										<td style={{ 
											padding: '12px 0', 
											textAlign: 'center',
											color: '#333' 
										}}>
											<input 
												type="checkbox"
												checked={selectedStores.includes(store._id)}
												onChange={(e) => {
													if (e.target.checked) {
														setSelectedStores([...selectedStores, store._id]);
													} else {
														setSelectedStores(selectedStores.filter(id => id !== store._id));
													}
												}}
												style={{ width: '16px', height: '16px' }}
											/>
										</td>
										<td style={{ padding: '12px 0', color: '#333' }}>{store.name}</td>
										<td style={{ padding: '12px 0', color: '#333' }}>{store.email}</td>
										<td style={{ padding: '12px 0', color: '#333' }}>{store.address || 'N/A'}</td>
										<td style={{ padding: '12px 0', color: '#333' }}>
											<div style={{ display: 'flex', gap: '5px' }}>
												<button 
													onClick={() => handleEditStore(store._id)}
													style={{
														padding: '4px 8px',
														backgroundColor: '#007bff',
														color: 'white',
														border: 'none',
														borderRadius: '3px',
														cursor: 'pointer',
														fontSize: '11px'
													}}
												>
													Edit
												</button>
												<button 
													onClick={() => handleDeleteStore(store._id)}
													style={{
														padding: '4px 8px',
														backgroundColor: '#dc3545',
														color: 'white',
														border: 'none',
														borderRadius: '3px',
														cursor: 'pointer',
														fontSize: '11px'
													}}
												>
													Delete
												</button>
											</div>
										</td>
									</tr>
								))}
								{filteredStores.length === 0 && (
									<tr>
										<td colSpan="5" style={{ 
											padding: '20px', 
											textAlign: 'center', 
											color: '#999',
											fontStyle: 'italic'
										}}>
											No stores found
										</td>
									</tr>
								)}
							</tbody>
						</table>

						{/* Store Pagination */}
						{filteredStores.length > itemsPerPage && (
							<div style={{
								display: 'flex',
								justifyContent: 'center',
								alignItems: 'center',
								gap: '10px',
								marginTop: '20px'
							}}>
								<button 
									onClick={() => setCurrentStorePage(prev => Math.max(1, prev - 1))}
									disabled={currentStorePage === 1}
									style={{
										padding: '8px 12px',
										backgroundColor: currentStorePage === 1 ? '#ccc' : '#007bff',
										color: 'white',
										border: 'none',
										borderRadius: '4px',
										cursor: currentStorePage === 1 ? 'not-allowed' : 'pointer'
									}}
								>
									Previous
								</button>
								<span style={{ color: '#666' }}>
									Page {currentStorePage} of {Math.ceil(filteredStores.length / itemsPerPage)}
								</span>
								<button 
									onClick={() => setCurrentStorePage(prev => Math.min(Math.ceil(filteredStores.length / itemsPerPage), prev + 1))}
									disabled={currentStorePage === Math.ceil(filteredStores.length / itemsPerPage)}
									style={{
										padding: '8px 12px',
										backgroundColor: currentStorePage === Math.ceil(filteredStores.length / itemsPerPage) ? '#ccc' : '#007bff',
										color: 'white',
										border: 'none',
										borderRadius: '4px',
										cursor: currentStorePage === Math.ceil(filteredStores.length / itemsPerPage) ? 'not-allowed' : 'pointer'
									}}
								>
									Next
								</button>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Rating Management Section */}
			<div style={{ 
				backgroundColor: 'white', 
				padding: '25px', 
				borderRadius: '8px', 
				boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
				marginTop: '30px'
			}}>
				<h3 style={{ 
					margin: '0 0 20px 0', 
					color: '#333', 
					fontSize: '18px',
					fontWeight: '600'
				}}>📊 Rating Management</h3>
				
				{/* Rating Filters */}
				<div style={{ 
					display: 'flex', 
					gap: '10px', 
					marginBottom: '20px',
					flexWrap: 'wrap'
				}}>
					<input 
						placeholder="Filter by Store" 
						value={ratingFilters.store} 
						onChange={(e) => setRatingFilters({ ...ratingFilters, store: e.target.value })}
						style={{ 
							padding: '8px', 
							border: '1px solid #ddd', 
							borderRadius: '4px',
							fontSize: '12px',
							flex: 1,
							minWidth: '120px'
						}}
					/>
					<input 
						placeholder="Filter by User" 
						value={ratingFilters.user} 
						onChange={(e) => setRatingFilters({ ...ratingFilters, user: e.target.value })}
						style={{ 
							padding: '8px', 
							border: '1px solid #ddd', 
							borderRadius: '4px',
							fontSize: '12px',
							flex: 1,
							minWidth: '120px'
						}}
					/>
					<select 
						value={ratingFilters.score} 
						onChange={(e) => setRatingFilters({ ...ratingFilters, score: e.target.value })}
						style={{ 
							padding: '8px', 
							border: '1px solid #ddd', 
							borderRadius: '4px',
							fontSize: '12px',
							minWidth: '120px'
						}}
					>
						<option value="">All Scores</option>
						<option value="5">5 Stars</option>
						<option value="4">4 Stars</option>
						<option value="3">3 Stars</option>
						<option value="2">2 Stars</option>
						<option value="1">1 Star</option>
					</select>
				</div>

				<table style={{ 
					width: '100%', 
					borderCollapse: 'collapse',
					fontSize: '14px'
				}}>
					<thead>
						<tr style={{ borderBottom: '2px solid #eee' }}>
							<th style={{ 
								textAlign: 'left', 
								padding: '12px 0', 
								color: '#666',
								fontWeight: '600'
							}}>Store</th>
							<th style={{ 
								textAlign: 'left', 
								padding: '12px 0', 
								color: '#666',
								fontWeight: '600'
							}}>User</th>
							<th style={{ 
								textAlign: 'left', 
								padding: '12px 0', 
								color: '#666',
								fontWeight: '600'
							}}>Rating</th>
							<th style={{ 
								textAlign: 'left', 
								padding: '12px 0', 
								color: '#666',
								fontWeight: '600'
							}}>Date</th>
							<th style={{ 
								textAlign: 'left', 
								padding: '12px 0', 
								color: '#666',
								fontWeight: '600'
							}}>Actions</th>
						</tr>
					</thead>
					<tbody>
						{filteredRatings.slice(0, 10).map((rating) => {
							const store = stores.find(s => s._id === rating.store);
							const user = users.find(u => u._id === rating.user);
							return (
								<tr key={rating._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
									<td style={{ padding: '12px 0', color: '#333' }}>
										{store ? store.name : 'Unknown Store'}
									</td>
									<td style={{ padding: '12px 0', color: '#333' }}>
										{user ? user.name : 'Unknown User'}
									</td>
									<td style={{ padding: '12px 0', color: '#333' }}>
										<div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
											<span style={{ color: '#ffc107' }}>
												{'⭐'.repeat(rating.score)}
											</span>
											<span style={{ fontSize: '12px', color: '#666' }}>
												({rating.score}/5)
											</span>
										</div>
									</td>
									<td style={{ padding: '12px 0', color: '#333' }}>
										{new Date(rating.createdAt).toLocaleDateString()}
									</td>
									<td style={{ padding: '12px 0', color: '#333' }}>
										<button 
											onClick={() => handleDeleteRating(rating._id)}
											style={{
												padding: '4px 8px',
												backgroundColor: '#dc3545',
												color: 'white',
												border: 'none',
												borderRadius: '3px',
												cursor: 'pointer',
												fontSize: '11px'
											}}
										>
											Delete
										</button>
									</td>
								</tr>
							);
						})}
						{filteredRatings.length === 0 && (
							<tr>
								<td colSpan="5" style={{ 
									padding: '20px', 
									textAlign: 'center', 
									color: '#999',
									fontStyle: 'italic'
								}}>
									No ratings found
								</td>
							</tr>
						)}
					</tbody>
				</table>

				{/* Rating Pagination */}
				{filteredRatings.length > itemsPerPage && (
					<div style={{
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						gap: '10px',
						marginTop: '20px'
					}}>
						<button 
							onClick={() => setCurrentRatingPage(prev => Math.max(1, prev - 1))}
							disabled={currentRatingPage === 1}
							style={{
								padding: '8px 12px',
								backgroundColor: currentRatingPage === 1 ? '#ccc' : '#007bff',
								color: 'white',
								border: 'none',
								borderRadius: '4px',
								cursor: currentRatingPage === 1 ? 'not-allowed' : 'pointer'
							}}
						>
							Previous
						</button>
						<span style={{ color: '#666' }}>
							Page {currentRatingPage} of {Math.ceil(filteredRatings.length / itemsPerPage)}
						</span>
						<button 
							onClick={() => setCurrentRatingPage(prev => Math.min(Math.ceil(filteredRatings.length / itemsPerPage), prev + 1))}
							disabled={currentRatingPage === Math.ceil(filteredRatings.length / itemsPerPage)}
							style={{
								padding: '8px 12px',
								backgroundColor: currentRatingPage === Math.ceil(filteredRatings.length / itemsPerPage) ? '#ccc' : '#007bff',
								color: 'white',
								border: 'none',
								borderRadius: '4px',
								cursor: currentRatingPage === Math.ceil(filteredRatings.length / itemsPerPage) ? 'not-allowed' : 'pointer'
							}}
						>
							Next
						</button>
					</div>
				)}
			</div>

			{/* Bulk Role Change Modal */}
			{showBulkRoleModal && (
				<div style={{
					position: 'fixed',
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					backgroundColor: 'rgba(0,0,0,0.5)',
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					zIndex: 1000
				}}>
					<div style={{
						backgroundColor: 'white',
						padding: '30px',
						borderRadius: '8px',
						width: '400px',
						maxWidth: '90vw'
					}}>
						<h3 style={{ margin: '0 0 20px 0', color: '#333' }}>
							Change Role for {selectedUsers.length} Users
						</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
							<select 
								value={bulkRoleChange} 
								onChange={(e) => setBulkRoleChange(e.target.value)}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							>
								<option value="">Select New Role</option>
								<option value="USER">Normal User</option>
								<option value="OWNER">Store Owner</option>
								<option value="ADMIN">System Administrator</option>
							</select>
							<div style={{ display: 'flex', gap: '10px' }}>
								<button 
									onClick={handleBulkRoleChange}
									disabled={!bulkRoleChange}
									style={{
										flex: 1,
										padding: '12px',
										backgroundColor: bulkRoleChange ? '#28a745' : '#ccc',
										color: 'white',
										border: 'none',
										borderRadius: '6px',
										cursor: bulkRoleChange ? 'pointer' : 'not-allowed'
									}}
								>
									Change Role
								</button>
								<button 
									onClick={() => {
										setShowBulkRoleModal(false);
										setBulkRoleChange('');
									}}
									style={{
										flex: 1,
										padding: '12px',
										backgroundColor: '#6c757d',
										color: 'white',
										border: 'none',
										borderRadius: '6px',
										cursor: 'pointer'
									}}
								>
									Cancel
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Edit User Modal */}
			{editingUser && (
				<div style={{
					position: 'fixed',
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					backgroundColor: 'rgba(0,0,0,0.5)',
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					zIndex: 1000
				}}>
					<div style={{
						backgroundColor: 'white',
						padding: '30px',
						borderRadius: '8px',
						width: '400px',
						maxWidth: '90vw'
					}}>
						<h3 style={{ margin: '0 0 20px 0', color: '#333' }}>Edit User</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
							<input 
								placeholder="Name" 
								value={editingUser.name} 
								onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							/>
							<input 
								placeholder="Email" 
								value={editingUser.email} 
								onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							/>
							<input 
								placeholder="Address" 
								value={editingUser.address || ''} 
								onChange={(e) => setEditingUser({ ...editingUser, address: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							/>
							<select 
								value={editingUser.role} 
								onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							>
								<option value="USER">Normal User</option>
								<option value="OWNER">Store Owner</option>
								<option value="ADMIN">System Administrator</option>
							</select>
							<div style={{ display: 'flex', gap: '10px' }}>
								<button 
									onClick={handleUpdateUser}
									style={{
										flex: 1,
										padding: '12px',
										backgroundColor: '#28a745',
										color: 'white',
										border: 'none',
										borderRadius: '6px',
										cursor: 'pointer'
									}}
								>
									Update
								</button>
								<button 
									onClick={() => setEditingUser(null)}
									style={{
										flex: 1,
										padding: '12px',
										backgroundColor: '#6c757d',
										color: 'white',
										border: 'none',
										borderRadius: '6px',
										cursor: 'pointer'
									}}
								>
									Cancel
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Edit Store Modal */}
			{editingStore && (
				<div style={{
					position: 'fixed',
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					backgroundColor: 'rgba(0,0,0,0.5)',
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					zIndex: 1000
				}}>
					<div style={{
						backgroundColor: 'white',
						padding: '30px',
						borderRadius: '8px',
						width: '400px',
						maxWidth: '90vw'
					}}>
						<h3 style={{ margin: '0 0 20px 0', color: '#333' }}>Edit Store</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
							<input 
								placeholder="Store Name" 
								value={editingStore.name} 
								onChange={(e) => setEditingStore({ ...editingStore, name: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							/>
							<input 
								placeholder="Store Email" 
								value={editingStore.email} 
								onChange={(e) => setEditingStore({ ...editingStore, email: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							/>
							<input 
								placeholder="Store Address" 
								value={editingStore.address || ''} 
								onChange={(e) => setEditingStore({ ...editingStore, address: e.target.value })}
								style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }}
							/>
							<div style={{ display: 'flex', gap: '10px' }}>
								<button 
									onClick={handleUpdateStore}
									style={{
										flex: 1,
										padding: '12px',
										backgroundColor: '#28a745',
										color: 'white',
										border: 'none',
										borderRadius: '6px',
										cursor: 'pointer'
									}}
								>
									Update
								</button>
								<button 
									onClick={() => setEditingStore(null)}
									style={{
										flex: 1,
										padding: '12px',
										backgroundColor: '#6c757d',
										color: 'white',
										border: 'none',
										borderRadius: '6px',
										cursor: 'pointer'
									}}
								>
									Cancel
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}


