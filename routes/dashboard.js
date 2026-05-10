const express = require('express');
const { stats } = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);
router.get('/', stats);
router.get('/stats', stats);

module.exports = router;
