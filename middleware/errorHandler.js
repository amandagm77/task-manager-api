// middleware/errorHandler.js

// Express identifies a function as an error-handling middleware by its
// FOUR-argument signature: (err, req, res, next).
// Express only routes execution here when next(err) is called anywhere
// in the application — it skips all normal middleware/routes.
function errorHandler(err, req, res, next) {
  // Log the full error server-side so you can debug it.
  // Never log this to the client — it can expose internals.
  console.error(`[${req.method}] ${req.path} →`, err.message);

  // Mongoose throws a ValidationError when schema rules fail
  // (required field missing, enum mismatch, wrong type, etc.)
  // That's always the client's fault, so 400 is correct.
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  // Mongoose throws a CastError when you pass a string that isn't
  // a valid ObjectId format as an :id param (e.g. /tasks/abc).
  // Again the client sent bad data, so 400.
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid task id format' });
  }

  // Anything else is an unexpected server-side problem.
  // We use err.status if someone set it deliberately, otherwise 500.
  const status = err.status || 500;
  const message = err.status ? err.message : 'Internal server error';
  res.status(status).json({ error: message });
}

module.exports = errorHandler;