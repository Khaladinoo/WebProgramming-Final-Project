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
 * Fetches the user's monthly budget limit for a given YYYY-MM period (defaults to current month),
 * computes active monthly subscription cost + monthly expenses, and returns remaining balance.
 */
router.get('/', authenticateToken, (req, res) => {
    try{
        const monthYear = req.query.month || getCurrentMonthYear();
        if(!/^\d{4}-\d{2}$/.test(monthYear)){
            return res.status(400).json({
                error: 'Invalid month format. Expected YYYY-MM (e.g., 2026-12).'
            });
        }

        const budgetRecord = db
      .prepare('SELECT id, month_year, monthly_limit FROM Budgets WHERE user_id = ? AND month_year = ?')
      .get(req.userId, monthYear);

      // Yearly subscriptions are normalized to monthly cost (amount / 12)
    const activeSubs = db
      .prepare("SELECT amount, billing_cycle FROM Subscriptions WHERE user_id = ? AND status = 'active'")
      .all(req.userId);

    const subscriptionsTotal = activeSubs.reduce((sum, sub) => {
      const monthlyEquivalent = sub.billing_cycle === 'yearly' ? sub.amount / 12 : sub.amount;
      return sum + monthlyEquivalent;
    }, 0);
    }
}); 