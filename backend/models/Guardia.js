const mongoose = require('mongoose');

// Áreas / tipos de personal que participan en una guardia, según el caso de estudio
// (Voladura, Sostenimiento, Explotación/Operación de equipos, Acarreo de mineral,
// Mantenimiento, Seguridad).
const AREAS_GUARDIA = ['Seguridad', 'Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento'];

// Sub-esquema: reporte de un área específica dentro de una guardia (equivale a cada
// bloque de texto que el personal escribía en el libro físico: "Personal de Voladura:",
// "Personal de Sostenimiento:", etc.)
const reporteAreaSchema = new mongoose.Schema(
  {
    area: { type: String, required: true, enum: AREAS_GUARDIA },
    personalACargo: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
    // Ubicación de la labor donde se ejecutó el trabajo (mencionada en el caso de
    // estudio, p.ej. "nivel 480"), útil para búsquedas espaciales de reportes.
    ubicacion: {
      nivel: { type: String, trim: true },
      labor: { type: String, trim: true },
      veta: { type: String, trim: true },
    },
    descripcion: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const guardiaSchema = new mongoose.Schema(
  {
    fecha: { type: Date, required: true, default: Date.now },
    // Los 3 turnos operativos definidos en el caso de estudio de MINSUR S.A. - San Rafael
    turno: {
      type: String,
      required: true,
      enum: [
        'Turno 1 (06:00 - 14:00)',
        'Turno 2 (14:00 - 22:00)',
        'Turno 3 (22:00 - 06:00)',
      ],
    },
    // Jefe de guardia / responsable del turno, encargado de la inducción y reparto
    // de guardia (proceso que, según el caso de estudio, toma 15 minutos).
    jefeGuardia: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal', required: true },
    duracionEntregaMinutos: { type: Number, default: 15, min: 0 },
    // Horas-hombre trabajadas durante el turno (N.º de trabajadores x horas del turno),
    // usadas como denominador de los índices de seguridad (Frecuencia, Severidad,
    // Accidentabilidad) exigidos en la gestión normativa minera.
    horasHombreTrabajadas: { type: Number, default: 0, min: 0 },
    // Reportes de cada área participante durante el turno (uno o varios).
    reportesPorArea: {
      type: [reporteAreaSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'La guardia debe incluir al menos el reporte de un área.',
      },
    },
    observacionesGenerales: { type: String, trim: true },
    estado: { type: String, enum: ['Abierta', 'Cerrada'], default: 'Abierta' },
    incidencias: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Incidencia' }],
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  },
  { timestamps: true }
);

guardiaSchema.statics.AREAS_GUARDIA = AREAS_GUARDIA;

module.exports = mongoose.model('Guardia', guardiaSchema);
