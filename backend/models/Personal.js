const mongoose = require('mongoose');

// Certificación / capacitación obligatoria del trabajador (examen médico ocupacional,
// curso de blaster, IPERC, trabajos en altura, espacios confinados, etc.), con control
// de vencimiento para cumplimiento normativo (DS 024-2016-EM).
const certificacionSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    entidadEmisora: { type: String, trim: true },
    fechaEmision: { type: Date },
    fechaVencimiento: { type: Date, required: true },
  },
  { _id: false }
);

const personalSchema = new mongoose.Schema(
  {
    codigo: { type: String, required: true, unique: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, required: true, trim: true },
    area: {
      type: String,
      required: true,
      enum: ['Seguridad', 'Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento', 'Operaciones'],
    },
    cargo: { type: String, required: true, trim: true },
    turno: { type: String, required: true, enum: ['Dia', 'Noche', 'Rotativo'] },
    correo: { type: String, trim: true, lowercase: true },
    telefono: { type: String, trim: true },
    estado: { type: String, enum: ['Activo', 'Inactivo', 'Vacaciones', 'Descanso Medico'], default: 'Activo' },
    fotografia: { type: String, default: '' },
    certificaciones: { type: [certificacionSchema], default: [] },
  },
  { timestamps: true }
);

personalSchema.index({ nombre: 'text', apellido: 'text', codigo: 'text' });

module.exports = mongoose.model('Personal', personalSchema);
