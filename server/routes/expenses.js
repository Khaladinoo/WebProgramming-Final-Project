const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Protected route: Requires valid JWT token.
 * Retrieves daily expenses belonging strictly to req.userId, joined with
 * category names. Supports optional query filters:
 * - ?category_id=<number>
 * - ?date=YYYY-MM-DD (exact date filter)
 * - ?month=YYYY-MM (month filter, useful for monthly view)
 */

router.get('/', authenticateToken, (req, res) => {
    try{
        const {category_id, date, month} = req.query;

        let sql =`
        SELECT
        e.id,
        e.category_id,
        c.name AS category_name,
        e.title,
        e.amount,
        e.expense_date
        FROM Expenses e
        JOIN Category c ON e.category_id = c.id
        WHERE e.user_id = ?
        `;
        const params = [req.userId];

        if (category_id) {
      sql += ' AND e.category_id = ?';
      params.push(Number(category_id));
    }

    if(date) {
        sql += 'AND e.expense_date = ?';
        params.push(date);
    }

    if(month) {
        sql += "AND strftime('%Y-%m', e.expense_date) = ?";
        params.push(month);
    }

    sql += 'ORDER BY e.expense_date DESC, e.id DESC';

    const expenses = db.prepare(sql).all(...params);
    return res.status(200).json(expenses);
    }catch (err) {
        console.error('Error fetching expenses:', err);
        return res.statusMessage(500).json({error: 'Failed to retrieve expenses.'});
    }
});

/**
 * Protected route: Requires valid JWT token.
 * Validates inputs, verifies category ownership, and records a new daily expense.
 */

router.post('/', authenticateToken, (req, res) => {
    try {
        const {category_id, title, amount, expense_date} = req.body;

        if (!category_id || !title || !title.trim() || amount === undefined || !expense_date) {
      return res.status(400).json({
        error: 'category_id, title, amount, and expense_date are required.'
      });
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(expense_date)) {
      return res.status(400).json({ error: 'expense_date must be in YYYY-MM-DD format.' });
    }

    const category = db
      .prepare('SELECT id, name FROM Categories WHERE id = ? AND user_id = ?')
      .get(Number(category_id), req.userId);

    if (!category) {
      return res.status(404).json({ error: 'Selected category was not found for your account.' });
    }

    const result = db
      .prepare(`
        INSERT INTO Expenses (user_id, category_id, title, amount, expense_date)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(req.userId, category.id, title.trim(), numericAmount, expense_date);

    return res.status(201).json({
      id: Number(result.lastInsertRowid),
      category_id: category.id,
      category_name: category.name,
      title: title.trim(),
      amount: numericAmount,
      expense_date
    });
  } catch (err) {
    console.error('Error logging expense:', err);
    return res.status(500).json({ error: 'Failed to log expense.' });
  }
});

/**
 * Protected route: Requires valid JWT token.
 * Updates an existing expense record owned by req.userId.
 */

router.put('/:id', authenticateToken, (req, res) => {
    try { 
        const expenseId = Number(req.params.id);

        const existing = db
      .prepare('SELECT * FROM Expenses WHERE id = ? AND user_id = ?')
      .get(expenseId, req.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const updatedCategoryId = req.body.category_id !== undefined ? Number(req.body.category_id) : existing.category_id;
    const updatedTitle = req.body.title !== undefined ? req.body.title.trim() : existing.title;
    const updatedAmount = req.body.amount !== undefined ? Number(req.body.amount) : existing.amount;
    const updatedDate = req.body.expense_date !== undefined ? req.body.expense_date : existing.expense_date;

    if (!updatedTitle || isNaN(updatedAmount) || updatedAmount <= 0) {
      return res.status(400).json({ error: 'Valid title and positive amount are required.' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(updatedDate)) {
      return res.status(400).json({ error: 'expense_date must be in YYYY-MM-DD format.' });
    }

    const category = db
      .prepare('SELECT id, name FROM Categories WHERE id = ? AND user_id = ?')
      .get(updatedCategoryId, req.userId);

    if (!category) {
      return res.status(404).json({ error: 'Selected category was not found for your account.' });
    }

    db.prepare(`
      UPDATE Expenses
      SET category_id = ?, title = ?, amount = ?, expense_date = ?
      WHERE id = ? AND user_id = ?
    `).run(category.id, updatedTitle, updatedAmount, updatedDate, expenseId, req.userId);

    return res.status(200).json({
      id: expenseId,
      category_id: category.id,
      category_name: category.name,
      title: updatedTitle,
      amount: updatedAmount,
      expense_date: updatedDate
    });
  } catch (err) {
    console.error('Error updating expense:', err);
    return res.status(500).json({ error: 'Failed to update expense.' });
    }
});

/**
 * Protected route: Requires valid JWT token.
 * Deletes an expense record strictly scoped to req.userId.
 */
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const expenseId = Number(req.params.id);

    const result = db
      .prepare('DELETE FROM Expenses WHERE id = ? AND user_id = ?')
      .run(expenseId, req.userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    return res.status(200).json({ message: 'Expense deleted successfully.' });
  } catch (err) {
    console.error('Error deleting expense:', err);
    return res.status(500).json({ error: 'Failed to delete expense.' });
  }
});

module.exports = router;
