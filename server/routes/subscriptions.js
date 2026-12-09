const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Enhances a raw database subscription row with:
 * 1. monthly_equivalent: Normalizes yearly plans (amount / 12) for monthly budget math.
 * 2. days_until_renewal: Exact integer day difference from today (local midnight).
 * 3. due_within_7_days: Boolean flag (true if active and renewing in 0 to 7 days).
 */
function enrichSubscription(sub) {

    const rawMonthly = sub.billing_cycle === 'yearly' ? sub.amount / 12 : sub.amount;
    const monthlyEquivalent = Number(rawMonthly.toFixed(2));

    const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = sub.next_renewal_date.split('-').map(Number);
  const renewalDate = new Date(year, month - 1, day);
  renewalDate.setHours(0, 0, 0, 0);

  const diffMs = renewalDate - today;
  const daysUntilRenewal = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const dueWithin7Days =
    sub.status === 'active' && daysUntilRenewal >= 0 && daysUntilRenewal <= 7;

  return {
    ...sub,
    monthly_equivalent: monthlyEquivalent,
    days_until_renewal: daysUntilRenewal,
    due_within_7_days: dueWithin7Days
  };
}

/**
 * Protected route: Requires valid JWT token.
 * Joins Subscriptions with Categories so the frontend receives both category_id
 * and category_name in a single request, sorted by earliest renewal date.
 */
router.get('/', authenticateToken, (req, res) => {
  try {
    const rows = db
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
        WHERE s.user_id = ?
        ORDER BY s.next_renewal_date ASC
      `)
      .all(req.userId);

    const enrichedSubscriptions = rows.map(enrichSubscription);
    return res.status(200).json(enrichedSubscriptions);
  } catch (err) {
    console.error('Error fetching subscriptions:', err);
    return res.status(500).json({ error: 'Failed to retrieve subscriptions.' });
  }
});

/**
 * Protected route: Requires valid JWT token.
 * Validates inputs, verifies that category_id belongs to req.userId,
 * and inserts the new subscription record.
 */
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      category_id,
      name,
      amount,
      billing_cycle,
      next_renewal_date,
      status = 'active'
    } = req.body;

    if (!category_id || !name || !name.trim() || amount === undefined || !billing_cycle || !next_renewal_date) {
      return res.status(400).json({
        error: 'category_id, name, amount, billing_cycle, and next_renewal_date are required.'
      });
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }

    if (!['monthly', 'yearly'].includes(billing_cycle)) {
      return res.status(400).json({ error: 'billing_cycle must be either "monthly" or "yearly".' });
    }

    if (!['active', 'paused'].includes(status)) {
      return res.status(400).json({ error: 'status must be either "active" or "paused".' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(next_renewal_date)) {
      return res.status(400).json({ error: 'next_renewal_date must be in YYYY-MM-DD format.' });
    }

    const category = db
      .prepare('SELECT id, name FROM Categories WHERE id = ? AND user_id = ?')
      .get(category_id, req.userId);

    if (!category) {
      return res.status(404).json({ error: 'Selected category was not found for your account.' });
    }

    const result = db
      .prepare(`
        INSERT INTO Subscriptions (user_id, category_id, name, amount, billing_cycle, next_renewal_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(req.userId, category.id, name.trim(), numericAmount, billing_cycle, next_renewal_date, status);

    const createdSub = enrichSubscription({
      id: Number(result.lastInsertRowid),
      category_id: category.id,
      category_name: category.name,
      name: name.trim(),
      amount: numericAmount,
      billing_cycle,
      next_renewal_date,
      status
    });

    return res.status(201).json(createdSub);
  } catch (err) {
    console.error('Error creating subscription:', err);
    return res.status(500).json({ error: 'Failed to create subscription.' });
  }
});

/**
 * Protected route: Requires valid JWT token.
 * Supports both full edits (from Edit Modal) and quick status toggles ('active' <-> 'paused').
 * Enforces user ownership via WHERE id = ? AND user_id = ?.
 */
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const subscriptionId = Number(req.params.id);
    const existing = db
      .prepare('SELECT * FROM Subscriptions WHERE id = ? AND user_id = ?')
      .get(subscriptionId, req.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }

    const updatedCategoryId = req.body.category_id !== undefined ? Number(req.body.category_id) : existing.category_id;
    const updatedName = req.body.name !== undefined ? req.body.name.trim() : existing.name;
    const updatedAmount = req.body.amount !== undefined ? Number(req.body.amount) : existing.amount;
    const updatedCycle = req.body.billing_cycle !== undefined ? req.body.billing_cycle : existing.billing_cycle;
    const updatedDate = req.body.next_renewal_date !== undefined ? req.body.next_renewal_date : existing.next_renewal_date;
    const updatedStatus = req.body.status !== undefined ? req.body.status : existing.status;
    
    if (!updatedName || isNaN(updatedAmount) || updatedAmount <= 0) {
      return res.status(400).json({ error: 'Valid name and positive amount are required.' });
    }

    if (!['monthly', 'yearly'].includes(updatedCycle)) {
      return res.status(400).json({ error: 'billing_cycle must be "monthly" or "yearly".' });
    }

    if (!['active', 'paused'].includes(updatedStatus)) {
      return res.status(400).json({ error: 'status must be "active" or "paused".' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(updatedDate)) {
      return res.status(400).json({ error: 'next_renewal_date must be in YYYY-MM-DD format.' });
    }

    const category = db
      .prepare('SELECT id, name FROM Categories WHERE id = ? AND user_id = ?')
      .get(updatedCategoryId, req.userId);

    if (!category) {
      return res.status(404).json({ error: 'Selected category was not found for your account.' });
    }

    const category = db
      .prepare('SELECT id, name FROM Categories WHERE id = ? AND user_id = ?')
      .get(updatedCategoryId, req.userId);

    if (!category) {
      return res.status(404).json({ error: 'Selected category was not found for your account.' });
    }

    db.prepare(`
      UPDATE Subscriptions
      SET category_id = ?, name = ?, amount = ?, billing_cycle = ?, next_renewal_date = ?, status = ?
      WHERE id = ? AND user_id = ?
    `).run(
      category.id,
      updatedName,
      updatedAmount,
      updatedCycle,
      updatedDate,
      updatedStatus,
      subscriptionId,
      req.userId
    );

    const updatedSub = enrichSubscription({
      id: subscriptionId,
      category_id: category.id,
      category_name: category.name,
      name: updatedName,
      amount: updatedAmount,
      billing_cycle: updatedCycle,
      next_renewal_date: updatedDate,
      status: updatedStatus
    });

    return res.status(200).json(updatedSub);
  } catch (err) {
    console.error('Error updating subscription:', err);
    return res.status(500).json({ error: 'Failed to update subscription.' });
  }
});

/**
 * Protected route: Requires valid JWT token.
 * Deletes a subscription only if it belongs to req.userId.
 */
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const subscriptionId = Number(req.params.id);

    const result = db
      .prepare('DELETE FROM Subscriptions WHERE id = ? AND user_id = ?')
      .run(subscriptionId, req.userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }

    return res.status(200).json({ message: 'Subscription deleted successfully.' });
  } catch (err) {
    console.error('Error deleting subscription:', err);
    return res.status(500).json({ error: 'Failed to delete subscription.' });
  }
});

module.exports = router;