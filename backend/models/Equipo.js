const mongoose = require('mongoose');

const equipoSchema = new mongoose.Schema(
  {
    codigo: { type: String, required: true, unique: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    tipo: {
      type: String,
      required: true,
      enum: ['Jumbo', 'Scooptram', 'Volquete', 'Compresor', 'Perforadora', 'Excavadora', 'Otro'],
    },
    modelo: { type: String, trim: true },
    serie: { type: String, trim: true },
    horasTrabajadas: { type: Number, default: 0, min: 0 },
    estado: { type: String, enum: ['Operativo', 'En mantenimiento', 'Averiado', 'De baja'], default: 'Operativo' },
    ultimoMantenimiento: { type: Date },
    proximoMantenimiento: { type: Date },
    observaciones: { type: String, trim: true },
    fotografia: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Equipo', equipoSchema);
