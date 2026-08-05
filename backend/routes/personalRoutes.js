const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/personalController');
const { protect } = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.use(protect);

router.route('/')
  .get(ctrl.listar)
  .post(authorize('Administrador', 'Jefe de Operaciones'), upload.single('fotografia'), (req, res, next) => {
    if (req.file) req.body.fotografia = `/uploads/${req.file.filename}`;
    next();
  }, ctrl.crear);

router.route('/:id')
  .get(ctrl.obtener)
  .put(authorize('Administrador', 'Jefe de Operaciones', 'Supervisor'), ctrl.actualizar)
  .delete(authorize('Administrador'), ctrl.eliminar);

module.exports = router;
