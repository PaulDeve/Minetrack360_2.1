const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/permisoTrabajoController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.route('/').get(ctrl.listar).post(ctrl.crear);
router.route('/:id').get(ctrl.obtener).put(ctrl.actualizar).delete(ctrl.eliminar);

module.exports = router;
