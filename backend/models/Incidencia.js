const mongoose = require('mongoose');

const incidenciaSchema = new mongoose.Schema(
  {
    guardia: { type: mongoose.Schema.Types.ObjectId, ref: 'Guardia', required: true },
    tipo: {
      type: String,
      required: true,
      enum: ['Accidente', 'Incidente', 'Condicion insegura', 'Observacion preventiva', 'Equipo averiado', 'Otros'],
    },
    descripcion: { type: String, required: true, trim: true },
    area: {
      type: String,
      required: true,
      enum: ['Seguridad', 'Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento', 'Operaciones'],
    },
    prioridad: { type: String, required: true, enum: ['Baja', 'Media', 'Alta', 'Critica'], default: 'Media' },
    estado: { type: String, enum: ['Pendiente', 'En proceso', 'Resuelto'], default: 'Pendiente' },
    hora: { type: String, required: true },
    ubicacion: {
      nivel: { type: String, trim: true },
      labor: { type: String, trim: true },
      veta: { type: String, trim: true },
    },
    // Campos usados para calcular los índices de seguridad minera (solo aplican a
    // incidencias de tipo "Accidente"): si generó incapacidad temporal/permanente y
    // cuántos días de trabajo se perdieron a causa de ella.
    incapacitante: { type: Boolean, default: false },
    diasPerdidos: { type: Number, default: 0, min: 0 },
    responsable: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal', required: true },
    equipoInvolucrado: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipo' },
    accionCorrectiva: { type: String, trim: true },
    fotografias: [{ type: String }],
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  },
  { timestamps: true }
);

incidenciaSchema.index({ tipo: 1, prioridad: 1, estado: 1, area: 1 });

module.exports = mongoose.model('Incidencia', incidenciaSchema);
