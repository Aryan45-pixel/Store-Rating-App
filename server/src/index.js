import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import app from './serverApp.js';

dotenv.config();

const port = process.env.PORT || 5000;

async function start() {
	try {
		const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/rating_app';
		await mongoose.connect(mongoUri);
		const httpServer = createServer(app);
		httpServer.listen(port, () => {
			console.log(`API listening on http://localhost:${port}`);
		});
	} catch (err) {
		console.error('Failed to start server', err);
		process.exit(1);
	}
}

start();


