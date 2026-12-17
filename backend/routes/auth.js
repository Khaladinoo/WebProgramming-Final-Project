const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
require('dotenv').config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'subbudget_dev_secret_key_2026';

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

        const createUserAndSeedCategories = db.transaction((uname, uemail, pHash) => {
            const insertUserStmt = db.prepare(
                'INSERT INTO Users (username, email, password_hash) VALUES (?, ?, ?)'
            );
            const userResult = insertUserStmt.run(uname.trim(), uemail, pHash);
        const newUserId = userResult.lastInsertRowid;

        const insertCategoryStmt = db.prepare(
        'INSERT INTO Categories (user_id, name) VALUES (?, ?)'
         );
        for (const categoryName of DEFAULT_CATEGORIES) {
        insertCategoryStmt.run(newUserId, categoryName);
        }

        return newUserId;
        });
        const newUserId = createUserAndSeedCategories(username, normalizedEmail, passwordHash);

        const token = jwt.sign(
            {userId: Number(newUserId), email:normalizedEmail },
            JWT_SECRET,
            { expiresIn: '7d'}
        );
        return res.status(201).json({
            message: 'User registered successfully and default categories seeded.',
            token,
            user: {
                id:Number(newUserId),
                username: username.trim(),
                email: normalizedEmail 
            }
        });
    }catch (err){
        console.error('Registration error:', err);
        return res.status(500).json({ error: 'Internal server error during registration.'});
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    
    const user = db.prepare('SELECT id, username, email, password_hash FROM Users WHERE email = ?').get(normalizedEmail);

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password.'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if(!isPasswordValid){
        return res.status(401).json({
            error: 'Invalid email or password.'
        });
    }
    const token = jwt.sign(
        {userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d'}
    );

    return res.status(200).json({
        message: 'Login successful.',
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    });
    }catch(err){
        console.error('Login error:', err);
        return res.status(500).json({ error: 'Internal server error during login.'});
    }
});

module.exports = router;