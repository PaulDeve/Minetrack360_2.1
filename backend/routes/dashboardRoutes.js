const express = require('express');
const router = express.Router();
const { obtenerDashboard } = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, obtenerDashboard);

module.exports = router;
