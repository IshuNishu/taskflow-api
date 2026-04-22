const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/response');

const getTasks = (req, res) => {
  const { status, priority, page = 1, limit = 10 } = req.query;
  let tasks = req.user.role === 'admin' ? [...db.tasks] : db.tasks.filter((t) => t.userId === req.user.id);
  if (status) tasks = tasks.filter((t) => t.status === status);
  if (priority) tasks = tasks.filter((t) => t.priority === priority);
  tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const total = tasks.length;
  const start = (Number(page) - 1) * Number(limit);
  const paginated = tasks.slice(start, start + Number(limit));
  return sendSuccess(res, { tasks: paginated, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) } }, 'Tasks fetched.');
};

const getTask = (req, res) => {
  const task = db.tasks.find((t) => t.id === req.params.id);
  if (!task) return sendError(res, 'Task not found.', 404);
  if (req.user.role !== 'admin' && task.userId !== req.user.id) return sendError(res, 'Access denied.', 403);
  return sendSuccess(res, task, 'Task fetched.');
};

const createTask = (req, res) => {
  const { title, description, priority = 'medium', dueDate } = req.body;
  const newTask = { id: uuidv4(), title, description: description || '', status: 'todo', priority, dueDate: dueDate || null, userId: req.user.id, userName: req.user.name, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  db.tasks.push(newTask);
  return sendSuccess(res, newTask, 'Task created.', 201);
};

const updateTask = (req, res) => {
  const index = db.tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) return sendError(res, 'Task not found.', 404);
  const task = db.tasks[index];
  if (req.user.role !== 'admin' && task.userId !== req.user.id) return sendError(res, 'Access denied.', 403);
  const { title, description, status, priority, dueDate } = req.body;
  db.tasks[index] = { ...task, title: title ?? task.title, description: description ?? task.description, status: status ?? task.status, priority: priority ?? task.priority, dueDate: dueDate ?? task.dueDate, updatedAt: new Date().toISOString() };
  return sendSuccess(res, db.tasks[index], 'Task updated.');
};

const deleteTask = (req, res) => {
  const index = db.tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) return sendError(res, 'Task not found.', 404);
  const task = db.tasks[index];
  if (req.user.role !== 'admin' && task.userId !== req.user.id) return sendError(res, 'Access denied.', 403);
  db.tasks.splice(index, 1);
  return sendSuccess(res, { id: req.params.id }, 'Task deleted.');
};

const getAllUsers = (req, res) => {
  const users = db.users.map(({ password, ...u }) => u);
  return sendSuccess(res, { users, total: users.length }, 'Users fetched.');
};

const getStats = (req, res) => {
  return sendSuccess(res, {
    totalUsers: db.users.length, totalTasks: db.tasks.length,
    tasksByStatus: { todo: db.tasks.filter((t) => t.status === 'todo').length, in_progress: db.tasks.filter((t) => t.status === 'in_progress').length, done: db.tasks.filter((t) => t.status === 'done').length },
    tasksByPriority: { low: db.tasks.filter((t) => t.priority === 'low').length, medium: db.tasks.filter((t) => t.priority === 'medium').length, high: db.tasks.filter((t) => t.priority === 'high').length },
  }, 'Stats fetched.');
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getAllUsers, getStats };
