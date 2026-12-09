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
        
    }
});