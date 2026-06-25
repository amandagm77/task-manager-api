// routes/taskRoutes.js
const express = require('express');
const router = express.Router();

const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
  completeTask,
} = require('../controllers/taskController');

// These paths are relative to wherever this router is mounted in server.js.
// Since we'll mount at /api/v1/tasks, these become:
//   GET    /api/v1/tasks
//   POST   /api/v1/tasks
//   GET    /api/v1/tasks/:id
//   PUT    /api/v1/tasks/:id
//   DELETE /api/v1/tasks/:id
//   PATCH /api/v1/tasks/:id/complete

router.get('/',     getAllTasks);
router.post('/',    createTask);
router.get('/stats', getTaskStats);
router.get('/:id',  getTaskById);
router.put('/:id',  updateTask);
router.patch('/:id/complete', completeTask);
router.delete('/:id', deleteTask);

module.exports = router;