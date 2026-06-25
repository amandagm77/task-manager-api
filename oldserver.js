//Keeping for notes

/*
// Import the express library we just installed
/*const express = require('express');

// Create an "app" object — this is our actual web server/application
const app = express();

// The port our server will listen on
const PORT = 3000;

// MIDDLEWARE: this line tells Express to parse incoming JSON request bodies
// and attach the result to req.body. Without this, req.body is undefined.
app.use(express.json());

// A simple test route so we know the server is alive.
// req = the incoming request, res = what we send back
app.get('/', (req, res) => {
  // .status(200) sets the HTTP status code, .json(...) sends a JSON response
  res.status(200).json({ message: 'Task Manager API is running' });
});

// Start the server listening for connections on PORT
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});*/ 
//Step 1: first version commented out for new test
/*
//Step 8: Rewriting GET Routes with Mongoose
const Task = require('./models/Task');

//Step 2:
const express = require('express');

//Step 5: MongoDB
const connectDB = require('./config/db'); // import our new connection function

const app = express();
const PORT = 3000;

app.use(express.json());

// Call the connection function once when the server starts up
connectDB();
*/

// Our "fake database" — just an array living in memory.
// Each task is an object with an id, a title, and a completed flag.
/* Commenting out per Step 8
let tasks = [
  { id: 1, title: 'Learn Express basics', completed: false },
  { id: 2, title: 'Build a REST API', completed: false }
];

// Keeps track of the next id to assign to a new task (we'll use this in Step 3)
let nextId = 3;
*/
//app.get('/', (req, res) => {
//  res.status(200).json({ message: 'Task Manager API is running' });
//});

/* Commented out for revision per Step 8
// GET /tasks — return the full list of tasks
app.get('/tasks', (req, res) => {
  // 200 OK is the standard status for a successful read
  res.status(200).json(tasks);
});

// GET /tasks/:id — return a single task by id
// :id is a route parameter — whatever the client puts there lands in req.params.id
app.get('/tasks/:id', (req, res) => {
  // req.params.id always arrives as a STRING, even though our ids are numbers,
  // so we convert it with Number() before comparing
  const id = Number(req.params.id);

  const task = tasks.find(t => t.id === id);

  if (!task) {
    // 404 Not Found — the id doesn't match any task in our array
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(200).json(task);
});
*/
/*
// GET /tasks — fetch all tasks from MongoDB
app.get('/tasks', async (req, res) => {
  try {
    // Task.find() with no arguments returns ALL documents in the collection.
    // It returns a Promise, so we await it.
    const tasks = await Task.find();
    res.status(200).json(tasks);
  } catch (err) {
    // Something went wrong talking to the database — respond with 500
    // (Internal Server Error) and don't leak raw internals to the client,
    // but DO log the real error for ourselves to debug.
    console.error('Error fetching tasks:', err.message);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /tasks/:id — fetch a single task by its MongoDB _id
app.get('/tasks/:id', async (req, res) => {
  try {
    // Note: MongoDB document ids are NOT plain numbers like our old in-memory
    // ids — they're auto-generated strings called ObjectIds, e.g.
    // "664f1b2c9a1e4e2d88f3a111". We use whatever id MongoDB assigned.
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (err) {
    // findById throws if the id string isn't a validly-FORMATTED ObjectId
    // at all (e.g. you typed "abc") — that's a client mistake, so 400 fits
    // better than 500 here.
    console.error('Error fetching task:', err.message);
    res.status(400).json({ error: 'Invalid task id' });
  }
});
*/
//Step 3: Creating new task
/* Commenting out per Step 9
// POST /tasks — create a new task
app.post('/tasks', (req, res) => {
  // req.body is populated by the express.json() middleware from Step 1.
  // We destructure the title out of it.
  const { title } = req.body;

  // Basic validation: title is required and must be a non-empty string
  if (!title || typeof title !== 'string' || title.trim() === '') {
    // 400 Bad Request — the client sent us something we can't use
    return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
  }

  // Build the new task object
  const newTask = {
    id: nextId++,        // use the current nextId, then increment it for next time
    title: title.trim(),
    completed: false      // new tasks always start incomplete
  };

  // Add it to our in-memory array
  tasks.push(newTask);

  // 201 Created — we successfully made a new resource.
  // Convention: respond with the resource we just created.
  res.status(201).json(newTask);
});

//Step 4: PUT and DELETE

// PUT /tasks/:id — update an existing task's title and/or completed status
app.put('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);          // which task — from the URL
  const { title, completed } = req.body;      // what to change — from the body

  const task = tasks.find(t => t.id === id);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  // Only overwrite fields the client actually sent.
  // This lets a client update just `completed` without resending `title`, etc.
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title must be a non-empty string' });
    }
    task.title = title.trim();
  }

  if (completed !== undefined) {
    if (typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed must be true or false' });
    }
    task.completed = completed;
  }

  // 200 OK — successful update, return the modified resource
  res.status(200).json(task);
});

// DELETE /tasks/:id — remove a task
app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);

  const index = tasks.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  // Remove exactly one element at that index
  tasks.splice(index, 1);

  // 204 No Content — successful deletion, intentionally no response body
  res.status(204).send();
});*/

/* Commented out for Practice Exercise
// POST /tasks — create a new task in MongoDB
app.post('/tasks', async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
    }

    // Task.create() builds a new document AND saves it to the database in one call.
    // It runs schema validation automatically before saving.
    const newTask = await Task.create({ title: title.trim() });

    res.status(201).json(newTask);
  } catch (err) {
    console.error('Error creating task:', err.message);
    res.status(500).json({ error: 'Failed to create task' });
  }
});
*/
/*
// Practice Exercise
// POST /tasks — create a new task in MongoDB
app.post('/tasks', async (req, res) => {
  try {
    const { title, priority } = req.body; // destructure priority too, alongside title

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
    }

    // Build the data object to create. Priority is optional —
    // only include it if the client actually sent one; otherwise
    // we let the Schema's `default` value take over.
    const taskData = { title: title.trim() };
    if (priority !== undefined) {
      taskData.priority = priority;
    }

    // Task.create() runs schema validation (including our enum check)
    // before saving. If priority is something like "urgent", this line
    // is what throws.
    const newTask = await Task.create(taskData);

    res.status(201).json(newTask);
  } catch (err) {
    console.error('Error creating task:', err.message);

    // Mongoose throws a specific error named 'ValidationError' when schema
    // rules fail (required field missing, enum mismatch, etc.). That's a
    // problem with the CLIENT's input, so it deserves 400, not 500.
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }

    // Anything else (DB connection dropped, etc.) is a genuine unexpected
    // server-side problem, so 500 fits there instead.
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT /tasks/:id — update an existing task
app.put('/tasks/:id', async (req, res) => {
  try {
    const { title, completed } = req.body;

    // Build an object containing only the fields the client actually sent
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

    // findByIdAndUpdate(id, updates, options) finds the doc, applies updates, saves it.
    // { new: true } tells Mongoose to return the UPDATED document, not the old one
    // (without it, you'd get back the version before your changes were applied).
    // { runValidators: true } makes sure schema rules still apply on update too.
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(updatedTask);
  } catch (err) {
    console.error('Error updating task:', err.message);
    res.status(400).json({ error: 'Invalid task id or data' });
  }
});

// DELETE /tasks/:id — remove a task
app.delete('/tasks/:id', async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting task:', err.message);
    res.status(400).json({ error: 'Invalid task id' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
}); */