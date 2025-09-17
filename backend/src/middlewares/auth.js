import createHttpError from 'http-errors';
import { verifyAccessToken } from '../utils/jwt.js';

export function requireAuth(req, res, next) {
	try {
		const authHeader = req.headers.authorization || '';
		const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
		if (!token) {
			return next(createHttpError(401, 'Authentication required'));
		}
		const payload = verifyAccessToken(token);
		req.user = { id: payload.sub, email: payload.email };
		return next();
	} catch (error) {
		return next(createHttpError(401, 'Invalid or expired token'));
	}
}

export default requireAuth;
