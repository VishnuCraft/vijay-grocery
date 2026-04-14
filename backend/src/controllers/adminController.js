const pool = require('../config/db');
const generateToken = require('../utils/generateToken');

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


// @desc    Switch to user account (Impersonation)
// @route   POST /api/admin/switch-user/:id
// @access  Private/Admin
const switchUser = async (req, res) => {
    const { id } = req.params;

    try {
        const [users] = await pool.execute('SELECT id, name, email, phone FROM users WHERE id = ?', [id]);
        
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = users[0];
        const token = generateToken(user.id);

        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            token: token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getStats, getAllUsers, switchUser };
