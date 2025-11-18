// db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'books.db');
const db = new sqlite3.Database(dbPath);

// Create tables on first run
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      year INTEGER NOT NULL,
      genre TEXT NOT NULL,
      pages INTEGER NOT NULL,
      description TEXT
    )
  `);

  // New table for users
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )
  `);
});

// --- User Functions ---

function findUserByEmail(email) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) =>
      err ? reject(err) : resolve(row)
    );
  });
}

function createUser(email, hashedPassword) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, hashedPassword],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
}

// --- Book Functions ---

function getAllBooks() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM books ORDER BY id DESC', [], (err, rows) =>
      err ? reject(err) : resolve(rows)
    );
  });
}

function insertBook(book) {
  const { title, author, year, genre, pages, description } = book;
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO books (title, author, year, genre, pages, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, author, Number(year), genre, Number(pages), description || null],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
}

function deleteAllBooks() {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM books', [], function (err) {
      if (err) return reject(err);
      resolve();
    });
  });
}

function deleteBookById(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM books WHERE id = ?', [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes); // 0 or 1
    });
  });
}

module.exports = {
  getAllBooks,
  insertBook,
  deleteAllBooks,
  deleteBookById,
  findUserByEmail,
  createUser,
};