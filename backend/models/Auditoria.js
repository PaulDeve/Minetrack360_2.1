const mongoose = require('mongoose');

const auditoriaSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
    accion: { type: String, required: true },
    entidad: { type: String, required: true },
    entidadId: { type: mongoose.Schema.Types.ObjectId },
    detalles: { type: mongoose.Schema.Types.Mixed },
    ip: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Auditoria', auditoriaSchema);
