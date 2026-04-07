const pool = require('../config/db');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT 
                c.id as cart_id, 
                c.quantity, 
                p.id as product_id,
                p.category_id,
                p.name as product_name,
                p.image,
                COALESCE(v.price, p.price) as price,
                v.id as variation_id,
                v.name as variation_name
             FROM carts c 
             JOIN products p ON c.product_id = p.id 
             LEFT JOIN product_variations v ON c.variation_id = v.id
             WHERE c.user_id = ?`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res) => {
    const { product_id, variation_id, quantity } = req.body;
    const variation_id_val = variation_id || null;
    const quantity_val = quantity || 1;

    try {
        // Check if item with same variation already exists in cart
        const [existing] = await pool.execute(
            'SELECT * FROM carts WHERE user_id = ? AND product_id = ? AND (variation_id = ? OR (variation_id IS NULL AND ? IS NULL))',
            [req.user.id, product_id, variation_id_val, variation_id_val]
        );

        if (existing.length > 0) {
            // Update quantity
            await pool.execute(
                'UPDATE carts SET quantity = quantity + ? WHERE id = ?',
                [quantity_val, existing[0].id]
            );
        } else {
            // Add new
            await pool.execute(
                'INSERT INTO carts (user_id, product_id, variation_id, quantity) VALUES (?, ?, ?, ?)',
                [req.user.id, product_id, variation_id_val, quantity_val]
            );
        }

        res.status(201).json({ message: 'Item added to cart' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private
const updateCartItem = async (req, res) => {
    const { quantity } = req.body;
    const { id } = req.params;

    try {
        await pool.execute('UPDATE carts SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, id, req.user.id]);
        res.json({ message: 'Cart updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
const removeFromCart = async (req, res) => {
    const { id } = req.params;

    try {
        await pool.execute('DELETE FROM carts WHERE id = ? AND user_id = ?', [id, req.user.id]);
        res.json({ message: 'Item removed from cart' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };
