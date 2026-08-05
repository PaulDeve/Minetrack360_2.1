const crudFactory = require('../utils/crudFactory');
const ChecklistEquipo = require('../models/ChecklistEquipo');

const base = crudFactory(ChecklistEquipo, {
  populate: 'equipo operador guardia',
  searchFields: ['resultado'],
});

// @desc    Obtener las plantillas estándar de ítems de verificación por tipo de equipo
// @route   GET /api/checklists/plantillas
const asyncHandler = require('express-async-handler');
const obtenerPlantillas = asyncHandler(async (req, res) => {
  res.json({ success: true, data: ChecklistEquipo.PLANTILLAS_CHECKLIST });
});

module.exports = { ...base, obtenerPlantillas };
