# TaskFlow Backend API

A scalable REST API with JWT authentication, role-based access control (RBAC), and a responsive frontend — built with Node.js + Express.

## 🚀 Quick Start

```bash
# 1. Clone & install
cd backend
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your JWT_SECRET

# 3. Start server
npm run dev        # development (nodemon)
npm start          # production
```

Server runs on **http://localhost:5000**

## 🌐 URLs
| URL | Description |
|-----|-------------|
| `http://localhost:5000` | Frontend UI |
| `http://localhost:5000/api/docs` | Swagger API Docs |
| `http://localhost:5000/api/health` | Health check |

## 🔐 Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@taskflow.com | admin123 |
| User | Register via UI | — |

## 📁 Project Structure
```
backend/
├── server.js              # Entry point
├── .env                   # Environment variables
├── public/
│   └── index.html         # Frontend SPA
└── src/
    ├── app.js             # Express app + middleware
    ├── config/
    │   └── db.js          # In-memory store (swap for real DB)
    ├── controllers/
    │   ├── authController.js
    │   └── taskController.js
    ├── middleware/
    │   ├── auth.js        # JWT verify + role guard
    │   └── validate.js    # Input sanitization & validation
    ├── routes/
    │   ├── auth.js
    │   ├── tasks.js
    │   └── admin.js
    └── utils/
        ├── jwt.js
        └── response.js
```

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | ❌ | Register new user |
| POST | `/api/v1/auth/login` | ❌ | Login, receive JWT |
| GET | `/api/v1/auth/me` | ✅ | Get current user profile |

### Tasks
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/api/v1/tasks` | ✅ | user/admin | Get tasks (paginated + filtered) |
| GET | `/api/v1/tasks/:id` | ✅ | user/admin | Get single task |
| POST | `/api/v1/tasks` | ✅ | user/admin | Create task |
| PUT | `/api/v1/tasks/:id` | ✅ | user/admin | Update task |
| DELETE | `/api/v1/tasks/:id` | ✅ | user/admin | Delete task |

### Admin (Admin only)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/admin/stats` | ✅ Admin | Platform statistics |
| GET | `/api/v1/admin/users` | ✅ Admin | All registered users |

### Query Parameters (GET /tasks)
- `status` — `todo` | `in_progress` | `done`
- `priority` — `low` | `medium` | `high`
- `page` — page number (default: 1)
- `limit` — items per page (default: 10)

## 🛡️ Security Features
- **bcrypt** password hashing (10 salt rounds)
- **JWT** authentication with expiry
- **Helmet** HTTP security headers
- **CORS** configured
- **Input sanitization** — strips HTML tags, validates types
- **Request size limit** — 10kb body limit
- **RBAC** — users can only access their own data; admins see all

## 🗄️ Database Schema (Production)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'todo' CHECK (status IN ('todo','in_progress','done')),
  priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  due_date DATE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
```

## 📈 Scalability
See [SCALABILITY.md](./SCALABILITY.md) for full notes on:
- Horizontal scaling with load balancers
- Redis caching strategy
- Microservices decomposition
- Docker deployment
- Rate limiting
