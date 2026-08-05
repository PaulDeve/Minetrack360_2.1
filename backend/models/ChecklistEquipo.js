const mongoose = require('mongoose');

// Ítem individual de la lista de verificación pre-uso (check-list).
const itemChecklistSchema = new mongoose.Schema(
  {
    descripcion: { type: String, required: true, trim: true },
    estado: { type: String, enum: ['Bueno', 'Malo', 'No aplica'], required: true, default: 'Bueno' },
    observacion: { type: String, trim: true },
  },
  { _id: false }
);

// Plantillas estándar de ítems de verificación pre-uso según el tipo de equipo.
// Se usan como sugerencia al crear un nuevo checklist desde el frontend.
const PLANTILLAS_CHECKLIST = {
  Jumbo: [
    'Niveles de aceite hidráulico y motor',
    'Fugas visibles de aceite / refrigerante',
    'Sistema de frenos de servicio y estacionamiento',
    'Luces, claxon y alarma de retroceso',
    'Extintor cargado y vigente',
    'Cinturón de seguridad en buen estado',
    'Estado de mangueras hidráulicas y perforadora',
    'Sistema de aire y agua sin fugas',
  ],
  Scooptram: [
    'Niveles de aceite hidráulico y motor',
    'Fugas visibles de aceite / refrigerante',
    'Sistema de frenos de servicio y estacionamiento',
    'Luces, claxon y alarma de retroceso',
    'Extintor cargado y vigente',
    'Cinturón de seguridad en buen estado',
    'Estado de neumáticos / orugas',
    'Cucharon y sistema de volteo',
  ],
  Volquete: [
    'Niveles de aceite y refrigerante',
    'Sistema de frenos',
    'Luces, claxon y alarma de retroceso',
    'Extintor cargado y vigente',
    'Cinturón de seguridad en buen estado',
    'Estado de neumáticos',
    'Sistema de tolva / volteo',
    'Espejos y visibilidad',
  ],
  Compresor: [
    'Niveles de aceite',
    'Fugas de aire / aceite',
    'Manómetros y válvulas de seguridad',
    'Mangueras y acoples en buen estado',
    'Extintor cargado y vigente',
  ],
  Perforadora: [
    'Estado de barras y brocas',
    'Sistema de aire y agua',
    'Mangueras sin fugas ni cortes',
    'Extintor cargado y vigente',
  ],
  Excavadora: [
    'Niveles de aceite hidráulico y motor',
    'Fugas visibles de aceite / refrigerante',
    'Sistema de frenos',
    'Luces, claxon y alarma de retroceso',
    'Extintor cargado y vigente',
    'Cinturón de seguridad en buen estado',
    'Estado de orugas / neumáticos',
    'Cucharon y brazo articulado',
  ],
  Otro: [
    'Niveles de fluidos',
    'Fugas visibles',
    'Sistema de frenos / paradas de emergencia',
    'Extintor cargado y vigente',
  ],
};

const checklistEquipoSchema = new mongoose.Schema(
  {
    equipo: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipo', required: true },
    operador: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal', required: true },
    guardia: { type: mongoose.Schema.Types.ObjectId, ref: 'Guardia' },
    turno: {
      type: String,
      required: true,
      enum: ['Turno 1 (06:00 - 14:00)', 'Turno 2 (14:00 - 22:00)', 'Turno 3 (22:00 - 06:00)'],
    },
    fecha: { type: Date, required: true, default: Date.now },
    horometroInicio: { type: Number, min: 0 },
    items: {
      type: [itemChecklistSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'El checklist debe incluir al menos un ítem de verificación.',
      },
    },
    resultado: {
      type: String,
      enum: ['Apto', 'Apto con observaciones', 'No apto - fuera de servicio'],
      default: 'Apto',
    },
    firmaOperador: { type: String }, // imagen de la firma en base64 (dataURL)
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  },
  { timestamps: true }
);

checklistEquipoSchema.statics.PLANTILLAS_CHECKLIST = PLANTILLAS_CHECKLIST;

module.exports = mongoose.model('ChecklistEquipo', checklistEquipoSchema);
