# TaskFlow — Scalability Notes

## Current Architecture
Single-process Node.js with in-memory store (for demo). Production path below.

## Production Database Migration
Replace `src/config/db.js` with:
- **PostgreSQL + Prisma ORM** — strongly typed schemas, migrations
- **MongoDB + Mongoose** — if document flexibility needed
- **Redis** — for session caching and rate-limiting

## Horizontal Scaling
1. **Stateless JWT** — no server-side sessions; any node can verify any token
2. **Load Balancer** (Nginx / AWS ALB) → multiple Node.js instances
3. **PM2 cluster mode** — `pm2 start server.js -i max` (uses all CPU cores)

## Caching Strategy
```
Client → CDN (static) → Load Balancer → Node (checks Redis) → Postgres
```
- Cache GET /tasks with Redis TTL 30s per user
- Invalidate on POST/PUT/DELETE

## Microservices Path (when scale demands)
| Service       | Responsibility              |
|---------------|-----------------------------|
| auth-service  | JWT issue, user CRUD        |
| task-service  | Task CRUD, filters          |
| notify-service| Email/push on due dates     |
| admin-service | Stats, user management      |

Message queue: **RabbitMQ / Kafka** for async events (e.g. "task completed" → notify)

## Docker Deployment
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```
```yaml
# docker-compose.yml
services:
  api:
    build: .
    ports: ["5000:5000"]
    environment:
      - JWT_SECRET=${JWT_SECRET}
      - DATABASE_URL=${DATABASE_URL}
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: taskflow
  redis:
    image: redis:7-alpine
```

## Rate Limiting (add express-rate-limit)
```js
const rateLimit = require('express-rate-limit');
app.use('/api/v1/auth', rateLimit({ windowMs: 15*60*1000, max: 20 }));
```

## Security Checklist
- [x] bcrypt password hashing (salt rounds 10)
- [x] JWT with expiry
- [x] Helmet HTTP headers
- [x] CORS configured
- [x] Input sanitization (strip HTML tags)
- [x] Request body size limit (10kb)
- [ ] HTTPS (add in production via Nginx/cert-manager)
- [ ] Rate limiting (add express-rate-limit)
- [ ] SQL injection safe (use parameterized queries with ORM)
