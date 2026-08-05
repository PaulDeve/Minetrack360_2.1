const mongoose = require('mongoose');

// Matriz de riesgo simplificada (Probabilidad x Severidad), según DS 024-2016-EM /
// buenas prácticas de gestión de riesgos en minería subterránea.
const riesgoSchema = new mongoose.Schema(
  {
    peligro: { type: String, required: true, trim: true },
    riesgo: { type: String, required: true, trim: true },
    probabilidad: { type: Number, required: true, min: 1, max: 5 }, // 1=raro ... 5=casi seguro
    severidad: { type: Number, required: true, min: 1, max: 5 }, // 1=leve ... 5=catastrófico
    medidaControl: { type: String, required: true, trim: true },
  },
  { _id: false }
);

// Nivel de riesgo derivado de probabilidad x severidad (matriz 5x5 estándar):
// 1-4 Bajo, 5-9 Medio, 10-14 Alto, 15-25 Crítico.
riesgoSchema.virtual('nivelRiesgo').get(function () {
  const valor = this.probabilidad * this.severidad;
  if (valor >= 15) return 'Critico';
  if (valor >= 10) return 'Alto';
  if (valor >= 5) return 'Medio';
  return 'Bajo';
});
riesgoSchema.set('toJSON', { virtuals: true });

const permisoTrabajoSchema = new mongoose.Schema(
  {
    tipo: {
      type: String,
      required: true,
      enum: ['PETAR', 'IPERC Continuo', 'ATS'],
    },
    guardia: { type: mongoose.Schema.Types.ObjectId, ref: 'Guardia', required: true },
    area: {
      type: String,
      required: true,
      enum: ['Seguridad', 'Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento'],
    },
    ubicacion: {
      nivel: { type: String, trim: true },
      labor: { type: String, trim: true },
      veta: { type: String, trim: true },
    },
    actividad: { type: String, required: true, trim: true },
    riesgos: {
      type: [riesgoSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Debe identificarse al menos un riesgo/peligro.',
      },
    },
    trabajadores: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Personal' }],
    supervisorAutoriza: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal', required: true },
    firmaSupervisor: { type: String }, // imagen de la firma en base64 (dataURL)
    horaInicio: { type: String, required: true },
    horaFinValidez: { type: String, required: true },
    estado: {
      type: String,
      enum: ['Vigente', 'Cerrado', 'Vencido', 'Suspendido'],
      default: 'Vigente',
    },
    observacionesCierre: { type: String, trim: true },
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  },
  { timestamps: true }
);

// El nivel de riesgo global del permiso es el máximo entre todos los riesgos identificados;
// se usa para resaltar visualmente los permisos de mayor criticidad (p.ej. PETAR obligatorio
// cuando el nivel de riesgo es Alto o Crítico).
permisoTrabajoSchema.virtual('nivelRiesgoMaximo').get(function () {
  const orden = { Bajo: 1, Medio: 2, Alto: 3, Critico: 4 };
  let max = 'Bajo';
  (this.riesgos || []).forEach((r) => {
    const valor = r.probabilidad * r.severidad;
    const nivel = valor >= 15 ? 'Critico' : valor >= 10 ? 'Alto' : valor >= 5 ? 'Medio' : 'Bajo';
    if (orden[nivel] > orden[max]) max = nivel;
  });
  return max;
});
permisoTrabajoSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('PermisoTrabajo', permisoTrabajoSchema);
