import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import storeRoutes from './routes/store.routes.js';
import ratingRoutes from './routes/rating.routes.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());

// Robust CORS: allow a single matching origin from a comma-separated list
const configuredOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174')
	.split(',')
	.map((s) => s.trim())
	.filter(Boolean);

app.use(
	cors({
		origin: (origin, callback) => {
			if (!origin) return callback(null, true);
			if (configuredOrigins.includes(origin)) return callback(null, true);
			if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);
			return callback(new Error('Not allowed by CORS'));
		},
		credentials: true,
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
	})
);

// Handle preflight requests (Express 5: cors() on app.use covers OPTIONS)

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);

app.use((err, _req, res, _next) => {
	console.error(err);
	res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

export default app;


