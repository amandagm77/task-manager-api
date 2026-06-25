const mongoose = require('mongoose');

// The Schema: describes the shape and rules for a Task document
const taskSchema = new mongoose.Schema({
  title: {
    type: String,        // must be a string
    required: true,       // must be present — Mongoose will reject saves without it
    trim: true            // automatically strips leading/trailing whitespace
  },
  completed: {
    type: Boolean,
    default: false        // if not provided, defaults to false — like our in-memory version
  },
  priority: {       //Practice Exercise
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  }
}, {
  timestamps: true        // automatically adds createdAt and updatedAt fields to every document
});

// The Model: compiled from the schema, this is what we actually use
// to query and modify the database. 'Task' (singular, capitalized) is
// the conventional naming — Mongoose maps it to a 'tasks' collection automatically.
const Task = mongoose.model('Task', taskSchema);

module.exports = Task;