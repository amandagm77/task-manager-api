// controllers/taskController.js
const Task = require('../models/Task');

// GET /api/v1/tasks/stats
async function getTaskStats(req, res, next) {
  try {
    // Run all five counts against the database
    const total = await Task.countDocuments();
    const completed = await Task.countDocuments({ completed: true });
    const low = await Task.countDocuments({ priority: 'low' });
    const medium = await Task.countDocuments({ priority: 'medium' });
    const high = await Task.countDocuments({ priority: 'high' });

    // incomplete doesn't need a database call — it's just math
    const incomplete = total - completed;

    // Build the response object and send it
    res.status(200).json({
      total: total,
      completed: completed,
      incomplete: incomplete,
      byPriority: {
        low: low,
        medium: medium,
        high: high
      }
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/tasks
// Returns all tasks. No filtering yet — that's a future feature.
async function getAllTasks(req, res, next) {
  try {
    const tasks = await Task.find();
    res.status(200).json(tasks);
  } catch (err) {
    next(err); // hand off to errorHandler middleware
  }
}

// GET /api/v1/tasks/:id
async function getTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);

    // findById returns null (not an error) when the id is valid format
    // but no document exists — we handle that explicitly with 404.
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (err) {
    // If req.params.id is malformed (not a valid ObjectId), Mongoose
    // throws a CastError — next(err) sends it to errorHandler.
    next(err);
  }
}

// POST /api/v1/tasks
async function createTask(req, res, next) {
  try {
    const { title, priority } = req.body;

    // Manual validation before hitting the database — fail fast.
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res
        .status(400)
        .json({ error: 'Title is required and must be a non-empty string' });
    }

    const taskData = { title: title.trim() };

    // Only include priority if the client sent one.
    // Otherwise let the schema default ('medium') take over.
    if (priority !== undefined) {
      taskData.priority = priority;
    }

    // Task.create() runs schema validation (enum check, required, etc.)
    // before saving. A bad enum value throws a ValidationError → errorHandler.
    const newTask = await Task.create(taskData);

    res.status(201).json(newTask);
  } catch (err) {
    next(err);
  }
}

// PUT /api/v1/tasks/:id
async function updateTask(req, res, next) {
  try {
    const { title, completed } = req.body;

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ error: 'Title must be a non-empty string' });
      }
      updates.title = title.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'Completed must be true or false' });
      }
      updates.completed = completed;
    }

    // New validation you didn't have before:
    // Sending an empty body to PUT is ambiguous — reject it explicitly.
    if (Object.keys(updates).length === 0) {
      return res
        .status(400)
        .json({ error: 'At least one field (title or completed) must be provided' });
    }

// NEW
const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
  returnDocument: 'after',
  runValidators: true
});

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(updatedTask);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/tasks/:id/complete
async function completeTask(req, res, next) {
  try {
    const completedTask = await Task.findByIdAndUpdate(req.params.id, { completed: true}, { returnDocument: 'after', runValidators: true })

    if (!completedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(completedTask);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/v1/tasks/:id
async function deleteTask(req, res, next) {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // 204 No Content: success, but intentionally no response body.
    // You deleted the resource — there's nothing to return.
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
  completeTask
};