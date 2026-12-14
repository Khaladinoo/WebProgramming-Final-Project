const jwt = require('jsonwebtoken');
require('dotenv').config();

function authenticateToken(req, res, next){
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
     
    if (!token){
        return res.status(401).json({
            error: 'Access denied. Authentication token is missing.'
        });
    }
    jwt.verify(token, process.env.JWT_SECRET, (err, decodedPayload) =>{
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