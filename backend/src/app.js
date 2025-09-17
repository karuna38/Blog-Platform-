import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import createHttpError from 'http-errors';

import router from './routes/index.js';

// Load environment variables
dotenv.config();

const app = express();

// Trust proxy if behind a reverse proxy (Heroku, Render, etc.)
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// Enable CORS for all origins by default (adjust in production)
app.use(cors());

// HTTP request logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Parse JSON and urlencoded bodies
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/', (req, res) => {
	return res.status(200).json({
		name: 'Blog Platform API',
		version: '1.0.0',
		status: 'ok'
	});
});

// API routes
app.use('/api', router);

// 404 handler for unknown routes
app.use((req, res, next) => {
	next(createHttpError(404, 'Not Found'));
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
	const status = err.status || err.statusCode || 500;
	const isProd = process.env.NODE_ENV === 'production';
	const payload = {
		status: 'error',
		message: err.message || 'Internal Server Error'
	};
	if (!isProd) {
		payload.stack = err.stack;
	}
	res.status(status).json(payload);
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	// eslint-disable-next-line no-console
	console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
