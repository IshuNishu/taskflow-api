const { verifyToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');
const db = require('../config/db');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
      return sendError(res, 'Access denied. No token provided.', 401);
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    const user = db.users.find((u) => u.id === decoded.id);
    if (!user) return sendError(res, 'User not found.', 401);
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return sendError(res, 'Token expired. Please login again.', 401);
    return sendError(res, 'Invalid token.', 401);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return sendError(res, `Access denied. Required role: ${roles.join(' or ')}.`, 403);
  next();
};

module.exports = { authenticate, authorize };
