// auth.js
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');
const path = require('path');

const dbPath = path.join(__dirname, 'books.db');
const db = new sqlite3.Database(dbPath);

// Create users table on first run
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// Hash password using SHA-256
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Register new user
function registerUser(email, password) {
  return new Promise((resolve, reject) => {
    const hashedPassword = hashPassword(password);
    db.run(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, hashedPassword],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return reject(new Error('Email already exists'));
          }
          return reject(err);
        }
        resolve({ id: this.lastID, email });
      }
    );
  });
}

// Authenticate user
function authenticateUser(email, password) {
  return new Promise((resolve, reject) => {
    const hashedPassword = hashPassword(password);
    db.get(
      'SELECT id, email FROM users WHERE email = ? AND password = ?',
      [email, hashedPassword],
      (err, row) => {
        if (err) return reject(err);
        if (!row) return reject(new Error('Invalid email or password'));
        resolve(row);
      }
    );
  });
}

// Get user by email
function getUserByEmail(email) {
  return new Promise((resolve, reject) => {
    db.get('SELECT id, email FROM users WHERE email = ?', [email], (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

module.exports = {
  registerUser,
  authenticateUser,
  getUserByEmail,
  hashPassword
};