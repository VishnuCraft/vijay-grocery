const pool = require('../config/db');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res) => {
    try {
        const [[{ totalOrders }]] = await pool.execute('SELECT COUNT(*) as totalOrders FROM orders');
        const [[{ totalProducts }]] = await pool.execute('SELECT COUNT(*) as totalProducts FROM products');
        const [[{ totalUsers }]] = await pool.execute('SELECT COUNT(*) as totalUsers FROM users');
        const [[{ totalRevenue }]] = await pool.execute('SELECT SUM(total_price) as totalRevenue FROM orders WHERE status != "Cancelled"');

        res.json({
            totalOrders,
            totalProducts,
            totalUsers,
            totalRevenue: Number(totalRevenue) || 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT id, name, email, phone, created_at FROM users ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getStats, getAllUsers };
