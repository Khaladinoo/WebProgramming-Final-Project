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

    const expenseResult = db
      .prepare(
        "SELECT COALESCE(SUM(amount), 0) AS total FROM Expenses WHERE user_id = ? AND strftime('%Y-%m', expense_date) = ?"
      )
      .get(req.userId, monthYear);

    const expensesTotal = expenseResult.total;
    const monthlyLimit = budgetRecord ? budgetRecord.monthly_limit : 0;
    const totalSpent = subscriptionsTotal + expensesTotal;
    const remainingBalance = budgetRecord ? monthlyLimit - totalSpent : 0;

    return res.status(200).json({
      month_year: monthYear,
      has_budget_set: Boolean(budgetRecord),
      monthly_limit: Number(monthlyLimit.toFixed(2)),
      subscriptions_total: Number(subscriptionsTotal.toFixed(2)),
      expenses_total: Number(expensesTotal.toFixed(2)),
      total_spent: Number(totalSpent.toFixed(2)),
      remaining_balance: Number(remainingBalance.toFixed(2))
    });
  } catch (err) {
    console.error('Error fetching monthly budget:', err);
    return res.status(500).json({ error: 'Failed to retrieve monthly budget.' });
  }
}); 

/**
 * Protected route: Requires valid JWT token.
 * Uses SQLite UPSERT (ON CONFLICT DO UPDATE) to create a new monthly budget
 * or update the existing monthly_limit for the selected YYYY-MM period.
 */
router.put('/', authenticateToken, (req, res) => {
  try {
    const monthYear = req.query.month || getCurrentMonthYear();
    const { monthly_limit } = req.body;
    
    if (!/^\d{4}-\d{2}$/.test(monthYear)) {
      return res.status(400).json({
        error: 'Invalid month format. Expected YYYY-MM (e.g., 2026-12).'
      });
    }
    const numericLimit = Number(monthly_limit);
    if (monthly_limit === undefined || isNaN(numericLimit) || numericLimit < 0) {
      return res.status(400).json({
        error: 'A valid non-negative monthly_limit is required.'
      });
    }
    db.prepare(`
      INSERT INTO Budgets (user_id, month_year, monthly_limit)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, month_year)
      DO UPDATE SET monthly_limit = excluded.monthly_limit
    `).run(req.userId, monthYear, numericLimit);

    return res.status(200).json({
      message: `Monthly budget for ${monthYear} saved successfully.`,
      month_year: monthYear,
      monthly_limit: Number(numericLimit.toFixed(2))
    });
  } catch (err) {
    console.error('Error updating monthly budget:', err);
    return res.status(500).json({ error: 'Failed to update monthly budget.' });
  }
});

module.exports = router;
