const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'subbudget_dev_secret_key_2026';

function authenticateToken(req, res, next){
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
     
    if (!token){
        return res.status(401).json({
            error: 'Access denied. Authentication token is missing.'
        });
    }
    jwt.verify(token, JWT_SECRET, (err, decodedPayload) =>{
        if(err){
            return res.status(403).json({
                error: 'Invalid or expired authentication token.'
            });
        }
        req.userId = decodedPayload.userId;

        next();
    });
}

module.exports = authenticateToken;