const asyncHandler = require('express-async-handler');
const crudFactory = require('../utils/crudFactory');
const Incidencia = require('../models/Incidencia');
const Guardia = require('../models/Guardia');

const base = crudFactory(Incidencia, {
  populate: 'responsable guardia equipoInvolucrado',
  searchFields: ['descripcion', 'accionCorrectiva'],
});

// Crear incidencia y vincularla automaticamente a la guardia
const crear = asyncHandler(async (req, res) => {
  const fotografias = (req.files || []).map((f) => `/uploads/${f.filename}`);
  const incidencia = await Incidencia.create({
    ...req.body,
    fotografias,
    creadoPor: req.usuario?._id,
  });

  await Guardia.findByIdAndUpdate(incidencia.guardia, { $push: { incidencias: incidencia._id } });

  const populated = await incidencia.populate('responsable guardia equipoInvolucrado');
  res.status(201).json({ success: true, data: populated });
});

module.exports = { ...base, crear };
