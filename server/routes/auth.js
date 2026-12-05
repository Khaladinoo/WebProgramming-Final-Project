const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
require('dotenv').config();

const router = express.Router();

const DEFAULT_CATEGORIES = [
    'Food',
    'Transport',
    'Study',
    'Bills',
    'Entertainment',
    'Other'
];

router.post('/register', async (req, res) => {
    try{
        const{ username, email, password } = req.body;

        if(!username || !email || !password){
            return res.status(400).json({
                error: 'Username, email, and password are all required.'
            });
        }
        if(password.length < 6) {
            return res.status(400).json({
                error: 'Password must be at least 6 characters long.'
            });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = db.prepare('SELECT id FROM Users WHERE email = ?').get(normalizedEmail);
        if(existingUser) {
            return res.status(409).json({
                error: 'An account with this email already exists.'
            });
        }
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
    }
});