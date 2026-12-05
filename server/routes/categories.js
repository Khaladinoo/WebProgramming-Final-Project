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
    }
});