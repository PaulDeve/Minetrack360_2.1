const express = require('express');
const router = express.Router();
const { generarExcel, generarPDF } = require('../controllers/reporteController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/excel/:tipo', protect, generarExcel);
router.get('/pdf/:tipo', protect, generarPDF);

module.exports = router;
