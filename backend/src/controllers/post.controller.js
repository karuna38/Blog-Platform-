import createHttpError from 'http-errors';
import prisma from '../lib/prisma.js';
import slugify from '../utils/slugify.js';

function selectPost() {
	return {
		id: true,
		title: true,
		slug: true,
		content: true,
		tags: true,
		published: true,
		likes: true,
		createdAt: true,
		updatedAt: true,
		author: {
			select: { id: true, name: true, avatarUrl: true }
		}
	};
}

export async function createPost(req, res, next) {
	try {
		const userId = req.user?.id;
		if (!userId) throw createHttpError(401, 'Unauthorized');
		const { title, content, tags = [], published = false } = req.body;
		if (!title || !content) throw createHttpError(400, 'title and content are required');
		const slug = await generateUniqueSlug(title);
		const post = await prisma.post.create({
			data: { title, content, slug, tags, published, authorId: userId },
			select: selectPost()
		});
		return res.status(201).json({ post });
	} catch (err) {
		return next(err);
	}
}

export async function getPostBySlug(req, res, next) {
	try {
		const { slug } = req.params;
		const post = await prisma.post.findUnique({ where: { slug }, select: selectPost() });
		if (!post) throw createHttpError(404, 'Post not found');
		return res.status(200).json({ post });
	} catch (err) {
		return next(err);
	}
}

export async function listPosts(req, res, next) {
	try {
		const { q, tag, authorId, page = 1, limit = 10 } = req.query;
		const pageNum = Math.max(1, Number(page));
		const pageSize = Math.min(50, Math.max(1, Number(limit)));
		const where = {
			AND: [
				q
					? {
						OR: [
							{ title: { contains: String(q), mode: 'insensitive' } },
							{ tags: { hasSome: [String(q)] } }
						]
					}
					: {},
				tag ? { tags: { has: String(tag) } } : {},
				authorId ? { authorId: String(authorId) } : {}
			]
		};
		const [total, posts] = await Promise.all([
			prisma.post.count({ where }),
			prisma.post.findMany({
				where,
				orderBy: { createdAt: 'desc' },
				select: selectPost(),
				skip: (pageNum - 1) * pageSize,
				take: pageSize
			})
		]);
		return res.status(200).json({
			items: posts,
			page: pageNum,
			limit: pageSize,
			total,
			pages: Math.ceil(total / pageSize)
		});
	} catch (err) {
		return next(err);
	}
}

export async function updatePost(req, res, next) {
	try {
		const userId = req.user?.id;
		if (!userId) throw createHttpError(401, 'Unauthorized');
		const { slug } = req.params;
		const post = await prisma.post.findUnique({ where: { slug } });
		if (!post) throw createHttpError(404, 'Post not found');
		if (post.authorId !== userId) throw createHttpError(403, 'Forbidden');
		const { title, content, tags, published } = req.body;
		let newSlug;
		if (title && title !== post.title) {
			newSlug = await generateUniqueSlug(title);
		}
		const updated = await prisma.post.update({
			where: { id: post.id },
			data: {
				title: title ?? post.title,
				content: content ?? post.content,
				tags: tags ?? post.tags,
				published: typeof published === 'boolean' ? published : post.published,
				slug: newSlug ?? post.slug
			},
			select: selectPost()
		});
		return res.status(200).json({ post: updated });
	} catch (err) {
		return next(err);
	}
}

export async function deletePost(req, res, next) {
	try {
		const userId = req.user?.id;
		if (!userId) throw createHttpError(401, 'Unauthorized');
		const { slug } = req.params;
		const post = await prisma.post.findUnique({ where: { slug } });
		if (!post) throw createHttpError(404, 'Post not found');
		if (post.authorId !== userId) throw createHttpError(403, 'Forbidden');
		await prisma.post.delete({ where: { id: post.id } });
		return res.status(204).send();
	} catch (err) {
		return next(err);
	}
}

async function generateUniqueSlug(title) {
	const base = slugify(title);
	let suffix = 0;
	while (true) {
		const trySlug = suffix === 0 ? base : `${base}-${suffix}`;
		const exists = await prisma.post.findUnique({ where: { slug: trySlug }, select: { id: true } });
		if (!exists) return trySlug;
		suffix += 1;
	}
}
