const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 'Name, email and password are required.', 400);
    }

    if (db.users.find((u) => u.email === email)) {
      return sendError(res, 'Email is already registered.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: uuidv4(),
      name,
      email,
      password: hashedPassword,
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);

    const token = generateToken({ id: newUser.id, role: newUser.role });
    return sendSuccess(res, {
      token,
      user: { id: newUser.id, name, email, role: newUser.role },
    }, 'Registration successful.', 201);

  } catch (err) {
    console.error('REGISTER ERROR:', err.message, err.stack);
    return sendError(res, 'Registration failed: ' + err.message, 500);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('LOGIN ATTEMPT:', email);

    if (!email || !password) {
      return sendError(res, 'Email and password are required.', 400);
    }

    const user = db.users.find((u) => u.email === email);
    console.log('USER FOUND:', user ? 'YES' : 'NO');

    if (!user) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    console.log('COMPARING PASSWORD...');
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('PASSWORD MATCH:', isMatch);

    if (!isMatch) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const token = generateToken({ id: user.id, role: user.role });
    return sendSuccess(res, {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    }, 'Login successful.');

  } catch (err) {
    console.error('LOGIN ERROR:', err.message, err.stack);
    return sendError(res, 'Login failed: ' + err.message, 500);
  }
};

const getProfile = (req, res) => {
  try {
    const { password, ...safeUser } = req.user;
    return sendSuccess(res, safeUser, 'Profile fetched.');
  } catch (err) {
    console.error('PROFILE ERROR:', err.message);
    return sendError(res, 'Could not fetch profile.', 500);
  }
};

module.exports = { register, login, getProfile };