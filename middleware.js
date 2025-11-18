// middleware.js
const auth = require('./auth');

// Middleware to check if user is authenticated
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    // Decode Basic Auth credentials
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
    const [email, password] = credentials.split(':');

    // Verify credentials
    auth.authenticateUser(email, password)
      .then(user => {
        req.user = user;
        next();
      })
      .catch(err => {
        res.status(401).json({ error: 'Invalid credentials' });
      });
  } catch (err) {
    res.status(401).json({ error: 'Invalid authorization header' });
  }
}

module.exports = { requireAuth };