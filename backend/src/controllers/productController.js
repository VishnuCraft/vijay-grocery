const pool = require('../config/db');

// @desc    Get all products (with optional search and category filter)
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    const { category, search } = req.query;
    let query = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id';
    let params = [];

    if (category || search) {
        query += ' WHERE';
        if (category) {
            query += ' p.category_id = ?';
            params.push(category);
        }
        if (search) {
            if (category) query += ' AND';
            query += ' (p.name LIKE ? OR p.tags LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
    }

    try {
        const [rows] = await pool.execute(query, params);
        
        if (rows.length > 0) {
            const productIds = rows.map(p => p.id);
            const [variations] = await pool.query(
                `SELECT * FROM product_variations WHERE product_id IN (${productIds.join(',')})`
            );
            
            rows.forEach(product => {
                product.variations = variations.filter(v => v.product_id === product.id);
            });
        }
        
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.execute(
            'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
            [id]
        );
        const product = rows[0];
        
        // Fetch variations
        const [variations] = await pool.execute(
            'SELECT * FROM product_variations WHERE product_id = ?',
            [id]
        );
        
        product.variations = variations;
        res.json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add a product (Admin Only)
// @route   POST /api/products
// @access  Private/Admin
const addProduct = async (req, res) => {
    const { category_id, name, description, price, stock } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    if (!name || !price || stock === undefined) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO products (category_id, name, description, price, stock, image, tags, attributes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [category_id, name, description, price, stock, image, req.body.tags || null, req.body.attributes ? JSON.stringify(req.body.attributes) : null]
        );
        res.status(201).json({ id: result.insertId, ...req.body, image });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a product (Admin Only)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
    const { category_id, name, description, price, stock, tags, attributes } = req.body;
    const { id } = req.params;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    try {
        const [result] = await pool.execute(
            'UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, stock = ?, image = ?, tags = ?, attributes = ? WHERE id = ?',
            [category_id, name, description, price, stock, image, tags || null, attributes ? JSON.stringify(attributes) : null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ id, category_id, name, description, price, stock, image });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a product (Admin Only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getProducts, getProductById, addProduct, updateProduct, deleteProduct };
