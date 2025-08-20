Backend API (Express + MongoDB)

Env vars:
- MONGO_URI
- JWT_SECRET
- PORT (default 5000)
- CORS_ORIGIN (default http://localhost:5173)

Scripts:
- npm run dev
- npm start

API overview:
- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/change-password
- GET  /api/admin/stats
- POST /api/admin/users
- GET  /api/admin/users
- GET  /api/admin/users/:id
- POST /api/admin/stores
- GET  /api/admin/stores
- GET  /api/stores               (user list/search)
- GET  /api/stores/owner/dashboard
- POST /api/ratings              (create/update)


