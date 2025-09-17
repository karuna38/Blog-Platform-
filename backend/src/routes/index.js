import { Router } from 'express';
import authRoutes from './auth.routes.js';
import postRoutes from './post.routes.js';

const router = Router();

router.get('/', (req, res) => {
	return res.status(200).json({ message: 'Welcome to the API' });
});

router.get('/health', (req, res) => {
	return res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);

export default router;
