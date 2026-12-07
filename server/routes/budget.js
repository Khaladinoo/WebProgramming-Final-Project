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
        
    }
}); 