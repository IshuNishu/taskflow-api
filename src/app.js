require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const adminRoutes = require('./routes/admin');
const { sendError } = require('./utils/response');

const app = express();

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

// Logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../public')));

// ── API Routes v1 ──
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/admin', adminRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'TaskFlow API is running', version: '1.0.0', timestamp: new Date().toISOString() });
});

// Inline Swagger UI
app.get('/api/docs', (_req, res) => {
  res.send(`<!DOCTYPE html>
<html><head><title>TaskFlow API Docs</title>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css">
<style>body{margin:0}#swagger-ui .topbar{background:#7c6eff}</style>
</head><body>
<div id="swagger-ui"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.min.js"></script>
<script>
SwaggerUIBundle({
  url: '/api/docs.json',
  dom_id: '#swagger-ui',
  presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
  layout: 'BaseLayout',
  deepLinking: true,
});
</script></body></html>`);
});

app.get('/api/docs.json', (_req, res) => {
  res.json({
    openapi: '3.0.0',
    info: { title: 'TaskFlow API', version: '1.0.0', description: 'REST API with JWT Auth & RBAC' },
    servers: [{ url: '/api/v1', description: 'API v1' }],
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }
    },
    paths: {
      '/auth/register': { post: { tags:['Auth'], summary:'Register new user', requestBody:{ required:true, content:{'application/json':{schema:{type:'object',required:['name','email','password'],properties:{name:{type:'string'},email:{type:'string'},password:{type:'string'}}}}}}, responses:{'201':{description:'Success'},'422':{description:'Validation error'}} } },
      '/auth/login': { post: { tags:['Auth'], summary:'Login and get JWT', requestBody:{ required:true, content:{'application/json':{schema:{type:'object',required:['email','password'],properties:{email:{type:'string',example:'admin@taskflow.com'},password:{type:'string',example:'admin123'}}}}}}, responses:{'200':{description:'Returns JWT token'},'401':{description:'Invalid credentials'}} } },
      '/auth/me': { get: { tags:['Auth'], summary:'Get profile', security:[{bearerAuth:[]}], responses:{'200':{description:'Profile data'}} } },
      '/tasks': {
        get: { tags:['Tasks'], summary:'Get tasks', security:[{bearerAuth:[]}], responses:{'200':{description:'Task list'}} },
        post: { tags:['Tasks'], summary:'Create task', security:[{bearerAuth:[]}], requestBody:{ required:true, content:{'application/json':{schema:{type:'object',required:['title'],properties:{title:{type:'string'},description:{type:'string'},priority:{type:'string'},dueDate:{type:'string'}}}}}}, responses:{'201':{description:'Task created'}} }
      },
      '/tasks/{id}': {
        get: { tags:['Tasks'], summary:'Get task by ID', security:[{bearerAuth:[]}], parameters:[{in:'path',name:'id',required:true,schema:{type:'string'}}], responses:{'200':{description:'Task data'}} },
        put: { tags:['Tasks'], summary:'Update task', security:[{bearerAuth:[]}], parameters:[{in:'path',name:'id',required:true,schema:{type:'string'}}], responses:{'200':{description:'Updated'}} },
        delete: { tags:['Tasks'], summary:'Delete task', security:[{bearerAuth:[]}], parameters:[{in:'path',name:'id',required:true,schema:{type:'string'}}], responses:{'200':{description:'Deleted'}} }
      },
      '/admin/stats': { get: { tags:['Admin'], summary:'Platform stats (admin only)', security:[{bearerAuth:[]}], responses:{'200':{description:'Stats'}} } },
      '/admin/users': { get: { tags:['Admin'], summary:'All users (admin only)', security:[{bearerAuth:[]}], responses:{'200':{description:'Users'}} } }
    }
  });
});

// 404 for unknown API routes
app.use('/api', (req, res) => {
  sendError(res, `Route ${req.originalUrl} not found.`, 404);
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('ERROR:', err.message);
  sendError(res, 'Internal server error.', 500);
});

module.exports = app;