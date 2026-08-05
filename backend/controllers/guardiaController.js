const asyncHandler = require('express-async-handler');
const crudFactory = require('../utils/crudFactory');
const Guardia = require('../models/Guardia');
const Incidencia = require('../models/Incidencia');

const base = crudFactory(Guardia, {
  populate: 'jefeGuardia incidencias reportesPorArea.personalACargo',
  searchFields: ['observacionesGenerales', 'reportesPorArea.descripcion'],
});

// Sobrescribe eliminar para tambien eliminar incidencias asociadas
const eliminarConIncidencias = asyncHandler(async (req, res) => {
  const guardia = await Guardia.findById(req.params.id);
  if (!guardia) {
    res.status(404);
    throw new Error('Guardia no encontrada');
  }
  await Incidencia.deleteMany({ guardia: guardia._id });
  await guardia.deleteOne();
  res.json({ success: true, message: 'Guardia e incidencias asociadas eliminadas' });
});

module.exports = { ...base, eliminar: eliminarConIncidencias };
