const { sendError } = require('../utils/response');
const sanitize = (str) => typeof str === 'string' ? str.trim().replace(/<[^>]*>/g, '') : str;

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];
  if (!name || sanitize(name).length < 2) errors.push({ field: 'name', message: 'Name must be at least 2 characters.' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push({ field: 'email', message: 'Valid email is required.' });
  if (!password || password.length < 6) errors.push({ field: 'password', message: 'Password must be at least 6 characters.' });
  if (errors.length) return sendError(res, 'Validation failed.', 422, errors);
  req.body.name = sanitize(name);
  req.body.email = email.toLowerCase().trim();
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];
  if (!email) errors.push({ field: 'email', message: 'Email is required.' });
  if (!password) errors.push({ field: 'password', message: 'Password is required.' });
  if (errors.length) return sendError(res, 'Validation failed.', 422, errors);
  req.body.email = email.toLowerCase().trim();
  next();
};

const validateTask = (req, res, next) => {
  const { title, priority, status } = req.body;
  const errors = [];
  if (!title || sanitize(title).length < 2) errors.push({ field: 'title', message: 'Task title must be at least 2 characters.' });
  if (priority && !['low','medium','high'].includes(priority)) errors.push({ field: 'priority', message: 'Priority must be low, medium, or high.' });
  if (status && !['todo','in_progress','done'].includes(status)) errors.push({ field: 'status', message: 'Status must be todo, in_progress, or done.' });
  if (errors.length) return sendError(res, 'Validation failed.', 422, errors);
  if (title) req.body.title = sanitize(title);
  if (req.body.description) req.body.description = sanitize(req.body.description);
  next();
};

module.exports = { validateRegister, validateLogin, validateTask };
