const crudFactory = require('../utils/crudFactory');
const Equipo = require('../models/Equipo');

module.exports = crudFactory(Equipo, {
  searchFields: ['nombre', 'codigo', 'modelo', 'serie'],
});
