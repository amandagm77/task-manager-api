// middleware/authenticate.js

// This middleware runs BEFORE your route handlers.
// Its job: check the request for a valid API key.
// If valid → call next() to pass control to the route.
// If invalid → stop here and return 401.

function authenticate(req, res, next) {
  // API keys are conventionally sent in a custom header.
  // 'x-api-key' is the standard name — lowercase, starts with x-.
  const clientKey = req.headers['x-api-key'];

  // No key at all → 401 Unauthorized
  // (401 means "you didn't identify yourself")
  if (!clientKey) {
    return res.status(401).json({
      error: 'Missing API key. Include x-api-key in your request headers.'
    });
  }

  // Wrong key → 403 Forbidden
  // (403 means "I know who you are, but you're not allowed in")
  // Note: some APIs return 401 for both — 403 is technically more accurate here.
  if (clientKey !== process.env.API_KEY) {
    return res.status(403).json({
      error: 'Invalid API key.'
    });
  }

  // Key is valid — pass control to the next middleware or route handler.
  next();
}

module.exports = authenticate;