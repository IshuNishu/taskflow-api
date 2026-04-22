require('dotenv').config();
const app = require('./src/app');
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 TaskFlow API  → http://localhost:${PORT}`);
  console.log(`📖 API Docs      → http://localhost:${PORT}/api/docs`);
  console.log(`❤️  Health        → http://localhost:${PORT}/api/health`);
  console.log(`🌐 Frontend      → http://localhost:${PORT}\n`);
});
