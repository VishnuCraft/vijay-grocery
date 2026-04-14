const express = require('express');
const { getStats, getAllUsers, switchUser } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.post('/switch-user/:id', switchUser);

module.exports = router;
