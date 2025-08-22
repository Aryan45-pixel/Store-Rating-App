import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import app from './serverApp.js';
import seedAdminUser from './seedAdmin.js';

dotenv.config();

const port = process.env.PORT || 5000;

async function start() {
	try {
		const mongoUri = process.env.MONGO_URI || 'mongodb+srv://aryantodkar2:n2PntGlLgC3hsEQe@cluster0.afkeb1n.mongodb.net/rating_app?retryWrites=true&w=majority&appName=Cluster0';
		await mongoose.connect(mongoUri);
		await seedAdminUser();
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
