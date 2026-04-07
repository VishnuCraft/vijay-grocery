const express = require('express');
const { getCoupons, addCoupon, deleteCoupon, validateCoupon } = require('../controllers/couponController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const router = express.Router();

// Public/Customer routes
router.post('/validate', protect, validateCoupon);

// Admin routes
router.get('/', protect, adminOnly, getCoupons);
router.post('/', protect, adminOnly, addCoupon);
router.delete('/:id', protect, adminOnly, deleteCoupon);

module.exports = router;
