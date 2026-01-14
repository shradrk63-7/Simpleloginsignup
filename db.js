// db.js
// Simple SQLite wrapper to initialize the database and expose a Database instance.
// Uses the `sqlite3` package in verbose mode for helpful logs.

const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Database file stored in project root
const dbPath = path.join(__dirname, 'users.db');

// Open (or create) the SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open database:', err);
    process.exit(1);
  }
});

// Initialize users table if it doesn't exist
const initSql = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

db.serialize(() => {
  db.run(initSql, (err) => {
    if (err) console.error('Failed to create users table:', err);
  });
});

module.exports = db;
