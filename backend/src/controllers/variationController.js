const pool = require('../config/db');

// @desc    Get variations for a product
// @route   GET /api/variations/product/:productId
// @access  Public
const getProductVariations = async (req, res) => {
    const { productId } = req.params;
    try {
        const [rows] = await pool.execute('SELECT * FROM product_variations WHERE product_id = ?', [productId]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add a product variation (Admin Only)
// @route   POST /api/variations
// @access  Private/Admin
const addVariation = async (req, res) => {
    const { product_id, name, price, stock } = req.body;
    try {
        const [result] = await pool.execute(
            'INSERT INTO product_variations (product_id, name, price, stock) VALUES (?, ?, ?, ?)',
            [product_id, name, price, stock]
        );
        res.status(201).json({ id: result.insertId, product_id, name, price, stock });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a product variation (Admin Only)
// @route   PUT /api/variations/:id
// @access  Private/Admin
const updateVariation = async (req, res) => {
    const { name, price, stock } = req.body;
    const { id } = req.params;
    try {
        await pool.execute(
            'UPDATE product_variations SET name = ?, price = ?, stock = ? WHERE id = ?',
            [name, price, stock, id]
        );
        res.json({ id, name, price, stock });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a product variation (Admin Only)
// @route   DELETE /api/variations/:id
// @access  Private/Admin
const deleteVariation = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.execute('DELETE FROM product_variations WHERE id = ?', [id]);
        res.json({ message: 'Variation removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getProductVariations, addVariation, updateVariation, deleteVariation };
