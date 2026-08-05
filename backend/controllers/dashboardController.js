const asyncHandler = require('express-async-handler');
const Guardia = require('../models/Guardia');
const Incidencia = require('../models/Incidencia');
const Personal = require('../models/Personal');
const Equipo = require('../models/Equipo');

// @desc    Obtener estadisticas generales y datos para graficos del dashboard
// @route   GET /api/dashboard
// @access  Private
const obtenerDashboard = asyncHandler(async (req, res) => {
  const en30Dias = new Date();
  en30Dias.setDate(en30Dias.getDate() + 30);

  const [
    totalReportes,
    totalIncidencias,
    incidenciasCriticas,
    equiposAveriados,
    personalActivo,
    reportesPendientes,
    incidenciasPorArea,
    incidenciasPorTurno,
    incidenciasPorGravedad,
    equiposConMasFallas,
    reportesPorFecha,
    incidentesPorMes,
    ultimosReportes,
    alertasRecientes,
    // --- Seguridad y cumplimiento normativo ---
    kpiAgregado,
    certificacionesPorVencer,
  ] = await Promise.all([
    Guardia.countDocuments(),
    Incidencia.countDocuments(),
    Incidencia.countDocuments({ prioridad: 'Critica' }),
    Equipo.countDocuments({ estado: 'Averiado' }),
    Personal.countDocuments({ estado: 'Activo' }),
    Incidencia.countDocuments({ estado: 'Pendiente' }),

    Incidencia.aggregate([{ $group: { _id: '$area', total: { $sum: 1 } } }, { $sort: { total: -1 } }]),

    Guardia.aggregate([{ $group: { _id: '$turno', total: { $sum: 1 } } }]),

    Incidencia.aggregate([{ $group: { _id: '$prioridad', total: { $sum: 1 } } }]),

    Incidencia.aggregate([
      { $match: { tipo: 'Equipo averiado', equipoInvolucrado: { $ne: null } } },
      { $group: { _id: '$equipoInvolucrado', fallas: { $sum: 1 } } },
      { $sort: { fallas: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'equipos', localField: '_id', foreignField: '_id', as: 'equipo' } },
      { $unwind: '$equipo' },
      { $project: { fallas: 1, nombre: '$equipo.nombre', codigo: '$equipo.codigo' } },
    ]),

    Guardia.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$fecha' } }, total: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),

    Incidencia.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, total: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),

    Guardia.find().sort('-createdAt').limit(5).populate('jefeGuardia'),

    Incidencia.find({ prioridad: { $in: ['Alta', 'Critica'] } })
      .sort('-createdAt')
      .limit(5)
      .populate('responsable guardia'),

    // Totales necesarios para los índices de seguridad minera (Frecuencia, Severidad,
    // Accidentabilidad), calculados sobre el histórico completo registrado en el sistema.
    Promise.all([
      Guardia.aggregate([{ $group: { _id: null, totalHorasHombre: { $sum: '$horasHombreTrabajadas' } } }]),
      Incidencia.countDocuments({ tipo: 'Accidente', incapacitante: true }),
      Incidencia.aggregate([{ $group: { _id: null, totalDiasPerdidos: { $sum: '$diasPerdidos' } } }]),
    ]),

    // Certificaciones/capacitaciones del personal que vencen en los próximos 30 días
    // (o que ya vencieron), para anticipar el cumplimiento normativo.
    Personal.aggregate([
      { $unwind: '$certificaciones' },
      { $match: { 'certificaciones.fechaVencimiento': { $lte: en30Dias } } },
      { $sort: { 'certificaciones.fechaVencimiento': 1 } },
      { $limit: 10 },
      {
        $project: {
          nombre: 1,
          apellido: 1,
          codigo: 1,
          area: 1,
          certificacion: '$certificaciones.nombre',
          fechaVencimiento: '$certificaciones.fechaVencimiento',
        },
      },
    ]),
  ]);

  const [horasHombreAgg, accidentesIncapacitantes, diasPerdidosAgg] = kpiAgregado;
  const totalHorasHombre = horasHombreAgg[0]?.totalHorasHombre || 0;
  const totalDiasPerdidos = diasPerdidosAgg[0]?.totalDiasPerdidos || 0;

  // Fórmulas estándar de seguridad ocupacional (base 1,000,000 de horas-hombre):
  // IF = N° accidentes incapacitantes x 1,000,000 / horas-hombre trabajadas
  // IS = N° días perdidos x 1,000,000 / horas-hombre trabajadas
  // IA = (IF x IS) / 1,000
  const indiceFrecuencia = totalHorasHombre > 0 ? (accidentesIncapacitantes * 1_000_000) / totalHorasHombre : 0;
  const indiceSeveridad = totalHorasHombre > 0 ? (totalDiasPerdidos * 1_000_000) / totalHorasHombre : 0;
  const indiceAccidentabilidad = (indiceFrecuencia * indiceSeveridad) / 1000;

  res.json({
    success: true,
    tarjetas: {
      totalReportes,
      totalIncidencias,
      incidenciasCriticas,
      equiposAveriados,
      personalActivo,
      reportesPendientes,
    },
    graficos: {
      incidenciasPorArea,
      incidenciasPorTurno,
      incidenciasPorGravedad,
      equiposConMasFallas,
      reportesPorFecha,
      incidentesPorMes,
    },
    ultimosReportes,
    alertasRecientes,
    seguridad: {
      kpis: {
        totalHorasHombre,
        accidentesIncapacitantes,
        totalDiasPerdidos,
        indiceFrecuencia: Number(indiceFrecuencia.toFixed(2)),
        indiceSeveridad: Number(indiceSeveridad.toFixed(2)),
        indiceAccidentabilidad: Number(indiceAccidentabilidad.toFixed(2)),
      },
      certificacionesPorVencer,
    },
  });
});

module.exports = { obtenerDashboard };
