const express = require('express');
const { getMedia, uploadMedia, deleteMedia } = require('../controllers/mediaController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get('/', getMedia);
router.post('/', upload.single('image'), uploadMedia);
router.delete('/:id', deleteMedia);

module.exports = router;
