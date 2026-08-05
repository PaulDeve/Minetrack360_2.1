const crudFactory = require('../utils/crudFactory');
const Personal = require('../models/Personal');

module.exports = crudFactory(Personal, {
  searchFields: ['nombre', 'apellido', 'codigo'],
});
