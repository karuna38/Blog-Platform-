import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { requireAuth } from '../middlewares/auth.js';
import { createPost, getPostBySlug, listPosts, updatePost, deletePost } from '../controllers/post.controller.js';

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

router.get(
	'/',
	validate([
		query('q').optional().isString(),
		query('tag').optional().isString(),
		query('authorId').optional().isString(),
		query('page').optional().isInt({ min: 1 }).toInt(),
		query('limit').optional().isInt({ min: 1, max: 50 }).toInt()
	]),
	listPosts
);

router.post(
	'/',
	requireAuth,
	validate([
		body('title').isString().isLength({ min: 1 }),
		body('content').isString().isLength({ min: 1 }),
		body('tags').optional().isArray(),
		body('published').optional().isBoolean()
	]),
	createPost
);

router.get(
	'/:slug',
	validate([param('slug').isString()]),
	getPostBySlug
);

router.put(
	'/:slug',
	requireAuth,
	validate([
		param('slug').isString(),
		body('title').optional().isString().isLength({ min: 1 }),
		body('content').optional().isString().isLength({ min: 1 }),
		body('tags').optional().isArray(),
		body('published').optional().isBoolean()
	]),
	updatePost
);

router.delete(
	'/:slug',
	requireAuth,
	validate([param('slug').isString()]),
	deletePost
);

export default router;
