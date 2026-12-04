const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'subbudget.db');

const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

db.exec(`
  -- Table 1: Users (Parent entity owning all user-specific financial data)
  CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Table 2: Categories (Default & custom spending categories per user)
  CREATE TABLE IF NOT EXISTS Categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
  );

  -- Table 3: Budgets (Monthly spending limit per user and specific YYYY-MM period)
  CREATE TABLE IF NOT EXISTS Budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    month_year TEXT NOT NULL,
    monthly_limit REAL NOT NULL,
    -- Prevent duplicate budget rows for the same user in the same month
    UNIQUE(user_id, month_year),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
  );

  -- Table 4: Subscriptions (Recurring charges linked to both User and Category)
  CREATE TABLE IF NOT EXISTS Subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    amount REAL NOT NULL,
    -- Enforce valid billing cycles at the database level
    billing_cycle TEXT NOT NULL CHECK(billing_cycle IN ('monthly', 'yearly')),
    next_renewal_date TEXT NOT NULL,
    -- Enforce valid subscription states ('active' counts toward budget, 'paused' does not)
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused')),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES Categories(id) ON DELETE RESTRICT
  );

  -- Table 5: Expenses (One-time daily expenditures linked to User and Category)
  CREATE TABLE IF NOT EXISTS Expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    expense_date TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES Categories(id) ON DELETE RESTRICT
  );
`);

console.log('✅ SQLite database & 5 tables initialized successfully.');

module.exports =db;
