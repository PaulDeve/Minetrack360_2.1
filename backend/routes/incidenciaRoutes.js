const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/incidenciaController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.use(protect);

router.route('/')
  .get(ctrl.listar)
  .post(upload.array('fotografias', 5), ctrl.crear);

router.route('/:id').get(ctrl.obtener).put(ctrl.actualizar).delete(ctrl.eliminar);

module.exports = router;
