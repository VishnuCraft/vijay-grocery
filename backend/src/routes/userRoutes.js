const express = require('express');
const {
    getUserProfile,
    updateUserProfile,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    getRecentlyViewed,
    addToRecentlyViewed,
    removeFromRecentlyViewed
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const router = express.Router();

router.use(protect); // All user profile/wishlist/rv routes are protected

router.get('/profile', getUserProfile);
router.put('/profile', upload.single('profile_image'), updateUserProfile);

router.get('/wishlist', getWishlist);
router.post('/wishlist', addToWishlist);
router.delete('/wishlist/:id', removeFromWishlist);

router.get('/recently-viewed', getRecentlyViewed);
router.post('/recently-viewed', addToRecentlyViewed);
router.delete('/recently-viewed/:id', removeFromRecentlyViewed);

module.exports = router;
