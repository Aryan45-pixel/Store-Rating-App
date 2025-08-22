import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [token, setToken] = useState(localStorage.getItem('token'));

	useEffect(() => {
		if (!token) return setUser(null);
		setUser(JSON.parse(localStorage.getItem('user') || 'null'));
	}, [token]);

	const value = useMemo(() => ({
		user,
		token,
		login: async (email, password) => {
			const { data } = await api.post('/auth/login', { email, password });
			localStorage.setItem('token', data.token);
			localStorage.setItem('user', JSON.stringify(data.user));
			setToken(data.token);
			setUser(data.user);
			return data.user;
		},
		register: async (payload) => {
			const { data } = await api.post('/auth/register', payload);
			localStorage.setItem('token', data.token);
			localStorage.setItem('user', JSON.stringify(data.user));
			setToken(data.token);
			setUser(data.user);
			return data.user;
		},
		logout: () => {
			localStorage.removeItem('token');
			localStorage.removeItem('user');
			setUser(null);
			setToken(null);
		},
	}), [user, token]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	return useContext(AuthContext);
}


