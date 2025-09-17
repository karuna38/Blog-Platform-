import bcrypt from 'bcryptjs';
import createHttpError from 'http-errors';
import prisma from '../lib/prisma.js';
import { signAccessToken } from '../utils/jwt.js';

const SALT_ROUNDS = 10;

export async function signup(req, res, next) {
	try {
		const { email, password, name } = req.body;
		if (!email || !password || !name) {
			throw createHttpError(400, 'email, password, and name are required');
		}
		const existing = await prisma.user.findUnique({ where: { email } });
		if (existing) {
			throw createHttpError(409, 'Email already in use');
		}
		const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
		const user = await prisma.user.create({ data: { email, passwordHash, name } });
		const token = signAccessToken({ sub: user.id, email: user.email });
		return res.status(201).json({
			user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, bio: user.bio },
			token
		});
	} catch (err) {
		return next(err);
	}
}

export async function login(req, res, next) {
	try {
		const { email, password } = req.body;
		if (!email || !password) {
			throw createHttpError(400, 'email and password are required');
		}
		const user = await prisma.user.findUnique({ where: { email } });
		if (!user) {
			throw createHttpError(401, 'Invalid credentials');
		}
		const match = await bcrypt.compare(password, user.passwordHash);
		if (!match) {
			throw createHttpError(401, 'Invalid credentials');
		}
		const token = signAccessToken({ sub: user.id, email: user.email });
		return res.status(200).json({
			user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, bio: user.bio },
			token
		});
	} catch (err) {
		return next(err);
	}
}

export async function me(req, res, next) {
	try {
		const userId = req.user?.id;
		if (!userId) {
			throw createHttpError(401, 'Unauthorized');
		}
		const user = await prisma.user.findUnique({ where: { id: userId } });
		if (!user) {
			throw createHttpError(404, 'User not found');
		}
		return res.status(200).json({
			user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, bio: user.bio }
		});
	} catch (err) {
		return next(err);
	}
}
