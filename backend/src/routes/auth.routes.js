import { Router } from 'express';
import { body } from 'express-validator';
import { signup, login, me } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

const validate = (rules) => [
	...rules,
	(req, res, next) => {
		const { validationResult } = require('express-validator');
		const result = validationResult(req);
		if (!result.isEmpty()) {
			return res.status(400).json({ errors: result.array() });
		}
		return next();
	}
];

router.post(
	'/signup',
	validate([
		body('email').isEmail().normalizeEmail(),
		body('password').isLength({ min: 6 }),
		body('name').isLength({ min: 1 })
	]),
	signup
);

router.post(
	'/login',
	validate([
		body('email').isEmail().normalizeEmail(),
		body('password').isLength({ min: 6 })
	]),
	login
);

router.get('/me', requireAuth, me);

export default router;
