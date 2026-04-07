const pool = require('../config/db');

// @desc    Get all media from gallery
// @route   GET /api/media
// @access  Private/Admin
const getMedia = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM media_gallery ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Upload media to gallery
// @route   POST /api/media
// @access  Private/Admin
const uploadMedia = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const { filename, mimetype, size, originalname } = req.file;
    const url = `/uploads/${filename}`;

    try {
        const [result] = await pool.execute(
            'INSERT INTO media_gallery (filename, url, original_name, mime_type, size) VALUES (?, ?, ?, ?, ?)',
            [filename, url, originalname, mimetype, size]
        );
        res.status(201).json({
            id: result.insertId,
            filename,
            url,
            original_name: originalname,
            mime_type: mimetype,
            size
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete media from gallery
// @route   DELETE /api/media/:id
// @access  Private/Admin
const deleteMedia = async (req, res) => {
    const { id } = req.params;

    try {
        // Find the file first
        const [rows] = await pool.execute('SELECT filename FROM media_gallery WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Media not found' });
        }

        const filename = rows[0].filename;
        const filePath = require('path').join(__dirname, '../uploads', filename);

        // Delete from database
        await pool.execute('DELETE FROM media_gallery WHERE id = ?', [id]);

        // Delete from filesystem
        const fs = require('fs');
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.json({ message: 'Media deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getMedia, uploadMedia, deleteMedia };
