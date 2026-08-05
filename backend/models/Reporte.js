const mongoose = require('mongoose');

const reporteSchema = new mongoose.Schema(
  {
    tipo: {
      type: String,
      required: true,
      enum: [
        'Incidencias del mes',
        'Equipos con mas fallas',
        'Personal con mas incidencias',
        'Guardias registradas',
        'Incidentes por area',
        'Incidentes criticos',
      ],
    },
    formato: { type: String, enum: ['PDF', 'Excel'], required: true },
    filtros: { type: mongoose.Schema.Types.Mixed },
    generadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    archivoUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reporte', reporteSchema);
