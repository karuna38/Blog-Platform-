# Blog Platform (Backend, Web, Mobile)

A full-stack blog platform with:
- Backend: Node.js (Express), JWT auth, PostgreSQL via Prisma
- Web frontend: React + Redux Toolkit + SCSS
- Mobile frontend: Flutter with GetX

## Prerequisites
- Node.js LTS (18+)
- PostgreSQL 14+
- Git

## Backend Setup

1. Configure environment
- Copy `backend/env.example` to `backend/.env` and update values.

2. Install dependencies
```bash
cd backend
npm install
```

3. Database & Prisma
```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. Run the API
```bash
npm run dev
```
Server: http://localhost:4000

### API Endpoints
- GET `/api/health`
- Auth: POST `/api/auth/signup`, POST `/api/auth/login`, GET `/api/auth/me`
- Posts: GET `/api/posts`, GET `/api/posts/:slug`, POST `/api/posts`, PUT `/api/posts/:slug`, DELETE `/api/posts/:slug`

## Web (React) – Coming Next
- Create React app scaffold with Redux Toolkit and SCSS.

## Mobile (Flutter) – Coming Next
- Flutter app scaffold with GetX for state and routing.

## Development Notes
- Follows modular structure: controllers, routes, middlewares, utils.
- Uses Prisma client singleton and environment loader.
- Includes validation, error handling, and secure auth practices.

## License
MIT
