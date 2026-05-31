const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'microwave.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    foodType TEXT NOT NULL,
    weight INTEGER NOT NULL,
    power INTEGER NOT NULL,
    time INTEGER NOT NULL,
    waterCategory TEXT DEFAULT 'medium_water',
    foodName TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`PRAGMA table_info(history)`, [], (err, rows) => {
    if (rows && !rows.find(row => row.name === 'waterCategory')) {
      db.run(`ALTER TABLE history ADD COLUMN waterCategory TEXT DEFAULT 'medium_water'`);
    }
  });

  db.run(`CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    foodType TEXT NOT NULL,
    weight INTEGER NOT NULL,
    power INTEGER NOT NULL,
    time INTEGER NOT NULL,
    waterCategory TEXT DEFAULT 'medium_water',
    foodName TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`PRAGMA table_info(favorites)`, [], (err, rows) => {
    if (rows && !rows.find(row => row.name === 'waterCategory')) {
      db.run(`ALTER TABLE favorites ADD COLUMN waterCategory TEXT DEFAULT 'medium_water'`);
    }
  });
});

module.exports = db;