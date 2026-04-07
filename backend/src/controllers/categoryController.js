const pool = require('../config/db');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM categories');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add a category (Admin Only)
// @route   POST /api/categories
// @access  Private/Admin
const addCategory = async (req, res) => {
    const { name, description } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO categories (name, image, description) VALUES (?, ?, ?)',
            [name, image, description]
        );
        res.status(201).json({ id: result.insertId, name, image, description });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a category (Admin Only)
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
    const { name, description } = req.body;
    const { id } = req.params;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    try {
        const [result] = await pool.execute(
            'UPDATE categories SET name = ?, image = ?, description = ? WHERE id = ?',
            [name, image, description, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }

        res.json({ id, name, image, description });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a category (Admin Only)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }

        res.json({ message: 'Category removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getCategories, addCategory, updateCategory, deleteCategory };
