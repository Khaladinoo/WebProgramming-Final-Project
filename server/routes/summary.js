const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

function getCurrentMonthYear() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Protected route: Requires valid JWT token.
 * Aggregates all financial metrics for the /dashboard view in a single response:
 * 1. Monthly budget limit, active subscriptions total, monthly expenses total, and remaining balance.
 * 2. Upcoming renewals due within the next 7 days (sorted earliest first).
 * 3. Category-wise spending breakdown (combining active monthly subscriptions + month expenses) for Chart.js.
 */
router.get('/', authenticateToken, (req, res) => {
  try {
    const monthYear = req.query.month || getCurrentMonthYear();

    if (!/^\d{4}-\d{2}$/.test(monthYear)) {
      return res.status(400).json({
        error: 'Invalid month format. Expected YYYY-MM (e.g., 2026-12).'
      });
    }

    const budgetRecord = db
      .prepare('SELECT monthly_limit FROM Budgets WHERE user_id = ? AND month_year = ?')
      .get(req.userId, monthYear);

    const monthlyLimit = budgetRecord ? budgetRecord.monthly_limit : 0;
    
  }
});