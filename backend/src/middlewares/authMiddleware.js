const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if (decoded.isAdmin) {
                // Admin logic
                const [rows] = await pool.execute('SELECT id, username FROM admins WHERE id = ?', [decoded.id]);
                if (rows.length === 0) {
                    return res.status(401).json({ message: 'Not authorized, admin not found' });
                }
                req.admin = rows[0];
            } else {
                // User logic
                const [rows] = await pool.execute('SELECT id, name, email FROM users WHERE id = ?', [decoded.id]);
                if (rows.length === 0) {
                    return res.status(401).json({ message: 'Not authorized, user not found' });
                }
                req.user = rows[0];
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const adminOnly = (req, res, next) => {
    if (req.admin) {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, adminOnly };
