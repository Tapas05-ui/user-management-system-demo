# User Management System — MERN Stack

A full-stack MERN application with JWT authentication, role-based access control (RBAC), and user lifecycle management.

## Demo accounts (after seeding)
| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin@123 | Admin |
| manager@example.com | Manager@123 | Manager |
| user@example.com | User@123 | User |

---

## Tech stack
- **Frontend**: React 18 + Vite + React Router v6 + Axios
- **Backend**: Node.js + Express 4
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (access token 15m + refresh token 7d via httpOnly cookie)
- **Deployment**: Vercel (frontend) + Render (backend) + MongoDB Atlas

---

## Local development

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)

### 1. Clone & install

```bash
git clone <your-repo-url>

# Backend
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT secrets in .env

# Frontend
cd ../frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
```

### 2. Seed the database

```bash
cd backend
npm run seed
```

### 3. Start dev servers

```bash
# Terminal 1 — backend
cd backend
npm run dev   # http://localhost:5000

# Terminal 2 — frontend
cd frontend
npm run dev   # http://localhost:5173
```

---

## API reference

### Auth routes
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login |
| POST | /api/auth/refresh | Public | Refresh access token |
| POST | /api/auth/logout | Private | Logout |
| GET  | /api/auth/me | Private | Get current user |

### User routes
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | /api/users | Admin, Manager | List users (paginated, filterable) |
| POST | /api/users | Admin | Create user |
| GET | /api/users/profile/me | All | Own profile |
| GET | /api/users/:id | Admin, Manager (any); User (own) | Get user |
| PUT | /api/users/:id | Admin (any); Manager (non-admin); User (own) | Update user |
| DELETE | /api/users/:id | Admin | Soft-delete (deactivate) |

### Query params for GET /api/users
- `page`, `limit` — pagination
- `search` — searches name and email
- `role` — filter by role (admin/manager/user)
- `status` — filter by status (active/inactive)

---

## RBAC permissions matrix

| Action | Admin | Manager | User |
|--------|-------|---------|------|
| View all users | ✅ | ✅ | ❌ |
| View admin users | ✅ | ❌ | ❌ |
| Create users | ✅ | ❌ | ❌ |
| Assign roles | ✅ | ❌ | ❌ |
| Edit any user | ✅ | Non-admin only | Own only |
| Change roles | ✅ | ❌ | ❌ |
| Deactivate users | ✅ | ❌ | ❌ |
| View own profile | ✅ | ✅ | ✅ |
| Update own profile | ✅ | ✅ | ✅ |

---

## Deployment

### Backend on Render
1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo, set root directory to `backend`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables from `.env.example`

### Frontend on Vercel
1. Import project on [vercel.com](https://vercel.com)
2. Set root directory to `frontend`
3. Add env variable: `VITE_API_URL=https://your-render-backend.onrender.com/api`
4. Deploy

### MongoDB Atlas
1. Create a free cluster on [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Add a database user and whitelist `0.0.0.0/0` for Render
3. Copy the connection string into `MONGO_URI`

---

## Project structure

```
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Route handlers
│   ├── middleware/     # auth, RBAC, error, validation
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── utils/          # JWT helpers, seeder
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/
        │   ├── common/     # ConfirmModal
        │   ├── layout/     # Sidebar layout
        │   └── users/      # UserFormModal
        ├── context/        # AuthContext
        ├── pages/          # Route-level pages
        └── utils/          # Axios instance
```
