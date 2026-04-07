const express = require('express');
const { getProductVariations, addVariation, updateVariation, deleteVariation } = require('../controllers/variationController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const router = express.Router();

// Public routes
router.get('/product/:productId', getProductVariations);

// Admin routes
router.post('/', protect, adminOnly, addVariation);
router.put('/:id', protect, adminOnly, updateVariation);
router.delete('/:id', protect, adminOnly, deleteVariation);

module.exports = router;
