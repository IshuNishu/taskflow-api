const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'taskflow_secret_key_2024_hardcoded_fallback';
const EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

const generateToken = (payload) => {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES });
};

const verifyToken = (token) => {
  return jwt.verify(token, SECRET);
};

module.exports = { generateToken, verifyToken };