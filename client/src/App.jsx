import { BrowserRouter, Link, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import './App.css';

function PrivateRoute({ children }) {
	const { token } = useAuth();
	return token ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
	const { user } = useAuth();
	return user?.role === 'ADMIN' ? children : <Navigate to="/" replace />;
}

function OwnerRoute({ children }) {
	const { user } = useAuth();
	return user?.role === 'OWNER' ? children : <Navigate to="/" replace />;
}

function Layout({ children }) {
	const { user, logout } = useAuth();
	return (
		<div>
			<nav style={{ display: 'flex', gap: 12 }}>
				<Link to="/">Stores</Link>
				{user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
				{user?.role === 'OWNER' && <Link to="/owner">Owner</Link>}
				{user ? (
					<button onClick={logout}>Logout</button>
				) : (
					<>
						<Link to="/login">Login</Link>
						<Link to="/register">Register</Link>
					</>
				)}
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

export default function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<Layout>
					<Routes>
						<Route path="/" element={<StoresPage />} />
						<Route path="/login" element={<LoginPage />} />
						<Route path="/register" element={<RegisterPage />} />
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
