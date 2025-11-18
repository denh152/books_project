// server.js
const path = require('path');
const express = require('express');
const db = require('./db');
const auth = require('./auth');
const { requireAuth } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============ AUTH ROUTES (Public) ============
app.post('/api/auth/signup', async (req, res) => {
  console.log('Signup request received:', req.body);
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    const user = await auth.registerUser(email, password);
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (e) {
    console.error('Signup error:', e);
    if (e.message === 'Email already exists') {
      return res.status(409).json({ error: e.message });
    }
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  console.log('Login request received:', req.body);
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = await auth.authenticateUser(email, password);
    res.json({ message: 'Login successful', user });
  } catch (e) {
    console.error('Login error:', e);
    res.status(401).json({ error: 'Invalid email or password' });
  }
});

// ============ BOOK ROUTES (Protected) ============
app.get('/api/books', requireAuth, async (req, res) => {
  try {
    const rows = await db.getAllBooks();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/books', requireAuth, async (req, res) => {
  try {
    const b = req.body;
    if (!b.title || !b.author || !b.year || !b.genre || !b.pages) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const { id } = await db.insertBook(b);
    res.status(201).json({ id, ...b });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/books', requireAuth, async (req, res) => {
  try {
    await db.deleteAllBooks();
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/books/:id', requireAuth, async (req, res) => {
  try {
    const changes = await db.deleteBookById(req.params.id);
    if (changes === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ STATIC FILES ============
// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// ============ START SERVER ============
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Signup: http://localhost:${PORT}/signup.html`);
  console.log(`Login: http://localhost:${PORT}/login.html`);
});