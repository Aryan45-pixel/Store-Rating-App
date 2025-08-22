import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function AuthLanding() {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <LoginCard />
            <RegisterCard />
        </div>
    );
}

function LoginCard() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    async function onSubmit(e) {
        e.preventDefault();
        setError(null);
        try {
            const u = await login(email, password);
            if (u?.role === 'SYSTEM_ADMIN') navigate('/admin');
            else if (u?.role === 'STORE_OWNER') navigate('/owner');
            else navigate('/user');
        } catch (e) {
            console.error('Login error:', e);
            setError(e.response?.data?.message || 'Login failed');
        }
    }

    return (
        <form onSubmit={onSubmit}>
            <h2>Login</h2>
            {error && <div style={{ color: 'red' }}>{error}</div>}
            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button>Login</button>
            <div style={{ marginTop: 8, textAlign: 'center' }}>
                Don't have an account? <Link to="#" onClick={(e) => { e.preventDefault(); document.getElementById('register-name')?.focus(); }}>Sign Up</Link>
            </div>
        </form>
    );
}

function RegisterCard() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
    const [error, setError] = useState(null);

    function update(k, v) {
        setForm((f) => ({ ...f, [k]: v }));
    }

    async function onSubmit(e) {
        e.preventDefault();
        setError(null);
        try {
            console.log('Submitting registration:', form);
            const u = await register(form);
            if (u?.role === 'SYSTEM_ADMIN') navigate('/admin');
            else if (u?.role === 'STORE_OWNER') navigate('/owner');
            else navigate('/user');
        } catch (e) {
            console.error('Registration error:', e);
            if (e.response?.data?.errors) {
                setError(e.response.data);
            } else {
                setError({ message: e.response?.data?.message || 'Registration failed' });
            }
        }
    }

    return (
        <form onSubmit={onSubmit}>
            <h2>Signup</h2>
            {error && (
                <div style={{ color: 'red' }}>
                    {Array.isArray(error?.errors)
                        ? error.errors.map((er, index) => <div key={index}>{er.msg || er.message}</div>)
                        : error?.message || error}
                </div>
            )}
            <input id="register-name" placeholder="Name (20-60)" value={form.name} onChange={(e) => update('name', e.target.value)} minLength={20} maxLength={60} required />
            <input placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            <input placeholder="Address (max 400)" value={form.address} onChange={(e) => update('address', e.target.value)} maxLength={400} required />
            <input placeholder="Password (8-16, 1 uppercase, 1 special)" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} minLength={8} maxLength={16} pattern={'^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,16}$'} required />
            <select value={form.role} onChange={(e) => update('role', e.target.value)}>
                <option value="NORMAL_USER">Normal User</option>
                <option value="STORE_OWNER">Store Owner</option>
                <option value="SYSTEM_ADMIN">System Administrator</option>
            </select>
            <button>Register</button>
        </form>
    );
}


