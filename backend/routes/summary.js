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


    const activeSubscriptions = db
      .prepare(`
        SELECT 
          s.id,
          s.category_id,
          c.name AS category_name,
          s.name,
          s.amount,
          s.billing_cycle,
          s.next_renewal_date,
          s.status
        FROM Subscriptions s
        JOIN Categories c ON s.category_id = c.id
        WHERE s.user_id = ? AND s.status = 'active'
        ORDER BY s.next_renewal_date ASC
      `)
      .all(req.userId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let subscriptionsTotal = 0;
    const upcomingRenewals = [];
    const categoryTotalsMap = {};

    for(const sub of activeSubscriptions) {
        const monthlyEquivalent = sub.billing_cycle === 'yearly' ? sub.amount / 12 : sub.amount;
      subscriptionsTotal += monthlyEquivalent;

      categoryTotalsMap[sub.category_name] =
        (categoryTotalsMap[sub.category_name] || 0) + monthlyEquivalent;

        const [year, month, day] = sub.next_renewal_date.split('-').map(Number);
      const renewalDate = new Date(year, month - 1, day);
      renewalDate.setHours(0, 0, 0, 0);

      const daysUntilRenewal = Math.round((renewalDate - today) / (1000 * 60 * 60 * 24));
      if (daysUntilRenewal >= 0 && daysUntilRenewal <= 7) {
        upcomingRenewals.push({
          ...sub,
          monthly_equivalent: Number(monthlyEquivalent.toFixed(2)),
          days_until_renewal: daysUntilRenewal
        });
      }
    }

    const monthlyExpensesByCategory = db
      .prepare(`
        SELECT 
          c.name AS category_name,
          COALESCE(SUM(e.amount), 0) AS category_total
        FROM Expenses e
        JOIN Categories c ON e.category_id = c.id
        WHERE e.user_id = ? AND strftime('%Y-%m', e.expense_date) = ?
        GROUP BY c.id, c.name
      `)
      .all(req.userId, monthYear);

    let expensesTotal = 0;
    for (const row of monthlyExpensesByCategory) {
      expensesTotal += row.category_total;
      categoryTotalsMap[row.category_name] =
        (categoryTotalsMap[row.category_name] || 0) + row.category_total;
    }
    
    const categoryBreakdown = Object.entries(categoryTotalsMap)
      .map(([category_name, total]) => ({
        category_name,
        total: Number(total.toFixed(2))
      }))
      .sort((a, b) => b.total - a.total);

    const totalSpent = subscriptionsTotal + expensesTotal;
    const remainingBalance = budgetRecord ? monthlyLimit - totalSpent : 0;

    return res.status(200).json({
      month_year: monthYear,
      has_budget_set: Boolean(budgetRecord),
      monthly_limit: Number(monthlyLimit.toFixed(2)),
      subscriptions_total: Number(subscriptionsTotal.toFixed(2)),
      expenses_total: Number(expensesTotal.toFixed(2)),
      total_spent: Number(totalSpent.toFixed(2)),
      remaining_balance: Number(remainingBalance.toFixed(2)),
      upcoming_renewals: upcomingRenewals,
      category_breakdown: categoryBreakdown
    });
  } catch (err) {
    console.error('Error generating dashboard summary:', err);
    return res.status(500).json({ error: 'Failed to generate dashboard summary.' });
  }
});

module.exports = router;