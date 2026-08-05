const crudFactory = require('../utils/crudFactory');
const PermisoTrabajo = require('../models/PermisoTrabajo');

const base = crudFactory(PermisoTrabajo, {
  populate: 'guardia trabajadores supervisorAutoriza',
  searchFields: ['actividad', 'observacionesCierre'],
});

module.exports = base;
