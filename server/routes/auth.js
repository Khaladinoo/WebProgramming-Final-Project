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
    }
});