const pool = require('../config/db');

// @desc    Get all coupons (Admin)
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT c.*, cat.name as category_name, p.name as product_name 
            FROM coupons c
            LEFT JOIN categories cat ON c.category_id = cat.id
            LEFT JOIN products p ON c.product_id = p.id
            ORDER BY c.created_at DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add new coupon (Admin)
// @route   POST /api/coupons
// @access  Private/Admin
const addCoupon = async (req, res) => {
    const { code, discount_type, discount_value, min_purchase, category_id, product_id, expiry_date } = req.body;

    try {
        const [result] = await pool.execute(
            'INSERT INTO coupons (code, discount_type, discount_value, min_purchase, category_id, product_id, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [code, discount_type, discount_value, min_purchase || 0, category_id || null, product_id || null, expiry_date || null]
        );
        res.status(201).json({ id: result.insertId, message: 'Coupon created successfully' });
    } catch (error) {
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Coupon code already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete coupon (Admin)
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = async (req, res) => {
    try {
        await pool.execute('DELETE FROM coupons WHERE id = ?', [req.params.id]);
        res.json({ message: 'Coupon deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Validate coupon (Customer)
// @route   POST /api/coupons/validate
// @access  Private
const validateCoupon = async (req, res) => {
    const { code, cartItems, totalAmount } = req.body;

    try {
        const [rows] = await pool.execute('SELECT * FROM coupons WHERE code = ? AND is_active = TRUE', [code]);
        if (rows.length === 0) {
            return res.status(400).json({ message: 'Invalid or inactive coupon code' });
        }

        const coupon = rows[0];

        // Check expiry
        if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date()) {
            return res.status(400).json({ message: 'Coupon has expired' });
        }

        // Check min purchase
        if (totalAmount < coupon.min_purchase) {
            return res.status(400).json({ message: `Minimum purchase of ₹${coupon.min_purchase} required` });
        }

        // Check category/product constraints
        let isEligible = true;
        if (coupon.category_id || coupon.product_id) {
            isEligible = cartItems.some(item => {
                if (coupon.product_id && item.product_id === coupon.product_id) return true;
                if (coupon.category_id && item.category_id === coupon.category_id) return true;
                return false;
            });
        }

        if (!isEligible) {
            return res.status(400).json({ message: 'This coupon is not applicable to any items in your cart' });
        }

        // Calculate discount
        let discount = 0;
        if (coupon.discount_type === 'percentage') {
            discount = (totalAmount * coupon.discount_value) / 100;
        } else {
            discount = coupon.discount_value;
        }

        res.json({
            message: 'Coupon applied successfully',
            discount: Math.min(discount, totalAmount),
            code: coupon.code
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getCoupons, addCoupon, deleteCoupon, validateCoupon };
