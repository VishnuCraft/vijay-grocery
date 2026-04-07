const jwt = require('jsonwebtoken');

const generateToken = (id, isAdmin = false) => {
    return jwt.sign(
        { id, isAdmin },
        process.env.JWT_SECRET,
        { expiresIn: isAdmin ? process.env.ADMIN_TOKEN_EXPIRY : process.env.USER_TOKEN_EXPIRY }
    );
};

module.exports = generateToken;
