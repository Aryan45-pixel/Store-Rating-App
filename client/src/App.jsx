import { BrowserRouter, Link, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import './App.css';

function PrivateRoute({ children }) {
	const { token } = useAuth();
	return token ? children : <Navigate to="/auth" replace />;
}

function AdminRoute({ children }) {
	const { user } = useAuth();
	return user?.role === 'SYSTEM_ADMIN' ? children : <Navigate to="/" replace />;
}

function OwnerRoute({ children }) {
	const { user } = useAuth();
	return user?.role === 'STORE_OWNER' ? children : <Navigate to="/" replace />;
}

function RoleRedirect() {
	const { user } = useAuth();
	if (!user) return <Navigate to="/auth" replace />;
	if (user.role === 'SYSTEM_ADMIN') return <Navigate to="/admin" replace />;
	if (user.role === 'STORE_OWNER') return <Navigate to="/owner" replace />;
	return <Navigate to="/user" replace />;
}

function Layout({ children }) {
	const { user, logout } = useAuth();
	return (
		<div>
			<nav style={{ display: 'flex', gap: 12 }}>
				<div>
					{user?.role === 'SYSTEM_ADMIN' && <Link to="/admin">Admin Dashboard</Link>}
					{user?.role === 'STORE_OWNER' && <Link to="/owner">Owner Dashboard</Link>}
					{user?.role === 'NORMAL_USER' && <Link to="/user">User Dashboard</Link>}
				</div>
				<div>
					{user ? (
						<button onClick={logout}>Logout</button>
					) : (
						<Link to="/auth">Login</Link>
					)}
				</div>
			</nav>
			<div style={{ padding: 16 }}>{children}</div>
		</div>
	);
}

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StoresPage from './pages/StoresPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ChangePassword from './pages/ChangePassword';
import AuthLanding from './pages/AuthLanding';
import UserDashboard from './pages/user/UserDashboard';

export default function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<Layout>
					<Routes>
						<Route path="/" element={<RoleRedirect />} />
						<Route path="/login" element={<LoginPage />} />
						<Route path="/register" element={<RegisterPage />} />
						<Route path="/auth" element={<AuthLanding />} />
						<Route path="/change-password" element={<PrivateRoute><ChangePassword /></PrivateRoute>} />
						<Route path="/user" element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
						<Route
							path="/admin"
							element={
								<PrivateRoute>
									<AdminRoute>
										<AdminDashboard />
									</AdminRoute>
								</PrivateRoute>
							}
						/>
						<Route
							path="/owner"
							element={
								<PrivateRoute>
									<OwnerRoute>
										<OwnerDashboard />
									</OwnerRoute>
								</PrivateRoute>
							}
						/>
					</Routes>
				</Layout>
			</BrowserRouter>
		</AuthProvider>
	);
}
