import dotenv from 'dotenv';

dotenv.config();

const requiredVars = ['JWT_SECRET', 'DATABASE_URL'];

for (const variableName of requiredVars) {
	if (!process.env[variableName]) {
		// eslint-disable-next-line no-console
		console.warn(`[env] Missing ${variableName}. Create a .env file based on .env.example.`);
	}
}

export const env = {
	nodeEnv: process.env.NODE_ENV || 'development',
	port: Number(process.env.PORT || 4000),
	jwtSecret: process.env.JWT_SECRET || 'dev-secret',
	jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
	databaseUrl: process.env.DATABASE_URL || ''
};

export default env;
