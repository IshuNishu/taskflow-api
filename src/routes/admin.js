const express = require('express');
const router = express.Router();
const { getAllUsers, getStats } = require('../controllers/taskController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));
router.get('/users', getAllUsers);
router.get('/stats', getStats);

module.exports = router;
