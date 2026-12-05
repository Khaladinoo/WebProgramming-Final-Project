const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Protected route: Requires valid JWT token.
 * Retrieves all default and custom categories belonging strictly to req.userId.
 */
router.get('/', authenticateToken, (req, res) => {
  try {
    const categories = db
      .prepare('SELECT id, name FROM Categories WHERE user_id = ? ORDER BY id ASC')
      .all(req.userId);

    return res.status(200).json(categories);
  } catch (err) {
    console.error('Error fetching categories:', err);
    return res.status(500).json({ error: 'Failed to retrieve categories.' });
  }
});
/**
 * Protected route: Requires valid JWT token.
 * Allows the user to add a new custom spending/subscription category (e.g., "Gym").
 */
router.post('/', authenticateToken, (req, res) => {
    try{
        const {name} = req.body;

        if (!name || !name.trim()) {
      return res.status(400).json({
        error: 'Category name is required.'
      });
    }

    const trimmedName = name.trim();

    const existingCategory = db
      .prepare('SELECT id FROM Categories WHERE user_id = ? AND LOWER(name) = LOWER(?)')
      .get(req.userId, trimmedName);

    if (existingCategory) {
      return res.status(409).json({
        error: 'You already have a category with this name.'
      });
    }

    const result = db
      .prepare('INSERT INTO Categories (user_id, name) VALUES (?, ?)')
      .run(req.userId, trimmedName);

    return res.status(201).json({
      id: Number(result.lastInsertRowid),
      name: trimmedName
    });
  } catch (err) {
    console.error('Error creating category:', err);
    return res.status(500).json({ error: 'Failed to create custom category.' });
    }
});

module.exports = router;