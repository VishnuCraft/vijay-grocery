const pool = require('../config/db');
const bcrypt = require('bcrypt');

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT id, name, email, phone, profile_image FROM users WHERE id = ?', [req.user.id]);
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    const { name, phone, password } = req.body;
    const profile_image = req.file ? `/uploads/${req.file.filename}` : req.body.profile_image;

    try {
        let query = 'UPDATE users SET name = ?, phone = ?, profile_image = ?';
        let params = [name, phone, profile_image];

        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            query += ', password = ?';
            params.push(hashedPassword);
        }

        query += ' WHERE id = ?';
        params.push(req.user.id);

        await pool.execute(query, params);
        res.json({ message: 'Profile updated', profile_image });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get wishlist
// @route   GET /api/user/wishlist
// @access  Private
const getWishlist = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT w.id as wishlist_id, p.* FROM wishlist w JOIN products p ON w.product_id = p.id WHERE w.user_id = ?',
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add to wishlist
// @route   POST /api/user/wishlist
// @access  Private
const addToWishlist = async (req, res) => {
    const { product_id } = req.body;

    try {
        const [existing] = await pool.execute(
            'SELECT * FROM wishlist WHERE user_id = ? AND product_id = ?',
            [req.user.id, product_id]
        );

        if (existing.length === 0) {
            await pool.execute('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [req.user.id, product_id]);
        }

        res.status(201).json({ message: 'Added to wishlist' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove from wishlist
// @route   DELETE /api/user/wishlist/:id
// @access  Private
const removeFromWishlist = async (req, res) => {
    const { id } = req.params;

    try {
        await pool.execute('DELETE FROM wishlist WHERE id = ? AND user_id = ?', [id, req.user.id]);
        res.json({ message: 'Removed from wishlist' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get recently viewed
// @route   GET /api/user/recently-viewed
// @access  Private
const getRecentlyViewed = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT rv.id as rv_id, p.* FROM recently_viewed rv JOIN products p ON rv.product_id = p.id WHERE rv.user_id = ? ORDER BY rv.visited_at DESC LIMIT 10',
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add to recently viewed
// @route   POST /api/user/recently-viewed
// @access  Private
const addToRecentlyViewed = async (req, res) => {
    const { product_id } = req.body;

    try {
        // Remove if exists to re-add at top
        await pool.execute('DELETE FROM recently_viewed WHERE user_id = ? AND product_id = ?', [req.user.id, product_id]);
        await pool.execute('INSERT INTO recently_viewed (user_id, product_id) VALUES (?, ?)', [req.user.id, product_id]);
        res.status(201).json({ message: 'Added to recently viewed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove from recently viewed
// @route   DELETE /api/user/recently-viewed/:id
// @access  Private
const removeFromRecentlyViewed = async (req, res) => {
    const { id } = req.params;

    try {
        await pool.execute('DELETE FROM recently_viewed WHERE id = ? AND user_id = ?', [id, req.user.id]);
        res.json({ message: 'Removed from recently viewed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getUserProfile,
    updateUserProfile,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    getRecentlyViewed,
    addToRecentlyViewed,
    removeFromRecentlyViewed
};
