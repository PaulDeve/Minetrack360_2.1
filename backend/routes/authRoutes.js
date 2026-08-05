const express = require('express');
const router = express.Router();
const { login, register, perfil, listarRoles } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

router.post('/login', login);
router.get('/roles', listarRoles);
router.get('/perfil', protect, perfil);
router.post('/register', protect, authorize('Administrador'), register);

module.exports = router;
