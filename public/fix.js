const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const hash = bcrypt.hashSync('admin123', 10);

const content = `const { v4: uuidv4 } = require('uuid');

const db = { users: [], tasks: [] };

const ADMIN_ID = uuidv4();

db.users.push({
  id: ADMIN_ID,
  name: 'Admin User',
  email: 'admin@taskflow.com',
  password: '${hash}',
  role: 'admin',
  createdAt: new Date().toISOString(),
});

['Build login API', 'Setup DB schema', 'Write tests'].forEach((title, i) => {
  db.tasks.push({
    id: uuidv4(),
    title,
    description: 'Seeded task',
    status: ['todo', 'in_progress', 'done'][i],
    priority: ['high', 'medium', 'low'][i],
    dueDate: null,
    userId: ADMIN_ID,
    userName: 'Admin User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
});

module.exports = db;
`;

const outPath = path.join(__dirname, 'src', 'config', 'db.js');
fs.writeFileSync(outPath, content);
console.log('✅ db.js fixed successfully!');
console.log('🔑 Hash generated:', hash);
console.log('👉 Now run: npm run dev');
console.log('👉 Login with: admin@taskflow.com / admin123');