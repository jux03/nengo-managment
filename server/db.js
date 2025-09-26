const path = require('path');
const sqlite3 = require('sqlite3').verbose();

let databaseInstance;

function initializeDatabase() {
  const dbPath = path.join(__dirname, 'data.sqlite');
  const db = new sqlite3.Database(dbPath);

  db.serialize(() => {
    db.run(
      'CREATE TABLE IF NOT EXISTS employees (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        name TEXT NOT NULL,\n        role TEXT NOT NULL,\n        email TEXT NOT NULL UNIQUE\n      )'
    );

    // Bookings: name, package, num_clients, email, phone, amount_paid, date
    db.run(
      'CREATE TABLE IF NOT EXISTS bookings (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        name TEXT NOT NULL,\n        package TEXT NOT NULL,\n        num_clients INTEGER NOT NULL,\n        email TEXT,\n        phone TEXT,\n        amount_paid REAL NOT NULL DEFAULT 0,\n        date TEXT NOT NULL\n      )'
    );
    db.run('CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date)');

    // Expenses: category, description, amount, date
    db.run(
      'CREATE TABLE IF NOT EXISTS expenses (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        category TEXT NOT NULL,\n        description TEXT,\n        amount REAL NOT NULL,\n        date TEXT NOT NULL\n      )'
    );
    db.run('CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date)');

    // Salaries: employee_name, month (YYYY-MM), amount, date_paid
    db.run(
      'CREATE TABLE IF NOT EXISTS salaries (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        employee_name TEXT NOT NULL,\n        month TEXT NOT NULL,\n        amount REAL NOT NULL,\n        date_paid TEXT NOT NULL\n      )'
    );
    db.run('CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month)');
  });

  return db;
}

async function getDatabase() {
  if (!databaseInstance) {
    databaseInstance = initializeDatabase();
  }
  return databaseInstance;
}

module.exports = { getDatabase };


