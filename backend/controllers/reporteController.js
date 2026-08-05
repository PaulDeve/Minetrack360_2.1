const asyncHandler = require('express-async-handler');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const Incidencia = require('../models/Incidencia');
const Guardia = require('../models/Guardia');
const Equipo = require('../models/Equipo');
const Personal = require('../models/Personal');
const Reporte = require('../models/Reporte');

const formatDate = (value) => {
  if (!value) return '—';
  if (value instanceof Date) return value.toLocaleString('es-PE');
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return new Date(value).toLocaleString('es-PE');
  }
  return String(value);
};

const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.length ? value.map(formatValue).join(', ') : '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'object') {
    if (value.nombre || value.apellido || value.correo || value.codigo) {
      const nombre = [value.nombre, value.apellido].filter(Boolean).join(' ');
      return [nombre, value.correo, value.codigo].filter(Boolean).join(' · ');
    }
    if (value.fecha || value.turno) {
      return `${value.fecha ? formatDate(value.fecha) : ''} ${value.turno ? `· ${value.turno}` : ''}`.trim();
    }
    return JSON.stringify(value).slice(0, 140);
  }
  return String(value);
};

const getPrimaryLabel = (item) => {
  if (item.area) return item.area;
  if (item.tipo) return item.tipo;
  if (item.turno) return item.turno;
  if (item.nombre) return item.nombre;
  if (item._id) return item._id;
  return 'Registro';
};

const normalizeItem = (item) => {
  if (!item || typeof item !== 'object') return {};

  if (item.tipo || item.area || item.descripcion || item.prioridad || item.estado) {
    return {
      Guardia: item.guardia?.fecha ? formatDate(item.guardia.fecha) : item.guardia?.turno || '—',
      Tipo: item.tipo || '—',
      Área: item.area || '—',
      Responsable: formatValue(item.responsable),
      Prioridad: item.prioridad || '—',
      Estado: item.estado || '—',
      Descripción: item.descripcion || '—',
    };
  }

  return {
    Fecha: item.fecha ? formatDate(item.fecha) : '—',
    Turno: item.turno || '—',
    Jefe: formatValue(item.jefeGuardia),
    Estado: item.estado || '—',
    Observaciones: item.observacionesGenerales || '—',
    Áreas: Array.isArray(item.reportesPorArea) ? item.reportesPorArea.map((r) => r.area).join(', ') : '—',
    Incidencias: Array.isArray(item.incidencias) ? item.incidencias.length : 0,
  };
};

const buildSummary = (flat, tipo) => {
  const total = flat.length;
  const contadorAreas = {};
  const contadorPrioridades = {};
  const contadorEstados = {};

  flat.forEach((item) => {
    const area = item.area || item._id || item.tipo || 'Sin área';
    contadorAreas[area] = (contadorAreas[area] || 0) + 1;

    if (item.prioridad) {
      contadorPrioridades[item.prioridad] = (contadorPrioridades[item.prioridad] || 0) + 1;
    }

    if (item.estado) {
      contadorEstados[item.estado] = (contadorEstados[item.estado] || 0) + 1;
    }
  });

  const topArea = Object.entries(contadorAreas).sort((a, b) => b[1] - a[1])[0];
  const topPriority = Object.entries(contadorPrioridades).sort((a, b) => b[1] - a[1])[0];
  const topEstado = Object.entries(contadorEstados).sort((a, b) => b[1] - a[1])[0];

  return {
    total,
    areaMayor: topArea ? `${topArea[0]} (${topArea[1]})` : 'Sin datos',
    prioridadMayor: topPriority ? `${topPriority[0]} (${topPriority[1]})` : 'Sin datos',
    estadoMayor: topEstado ? `${topEstado[0]} (${topEstado[1]})` : 'Sin datos',
    tipo,
  };
};

const drawMetricCard = (doc, x, y, width, height, title, value, color) => {
  doc.save();
  doc.fillColor('#F8FAFC').strokeColor(color).lineWidth(1);
  doc.roundedRect(x, y, width, height, 8).fillAndStroke();
  doc.fillColor(color).fontSize(7).font('Helvetica-Bold').text(title, x + 10, y + 9, { width: width - 20 });
  doc.fillColor('#0F172A').fontSize(12).font('Helvetica-Bold').text(value, x + 10, y + 23, { width: width - 20 });
  doc.restore();
};

const renderPDFHeader = (doc, tipo, isFirstPage = false) => {
  if (!isFirstPage) return;

  doc.save();
  doc.fillColor('#E0F2FE').rect(0, 0, 595, 84).fill();
  doc.fillColor('#1E3A8A').fontSize(20).font('Helvetica-Bold').text('MineTrack 360', 40, 20);
  doc.fillColor('#0F172A').fontSize(11).font('Helvetica').text(`Reporte dinámico: ${tipo}`, 40, 48);
  doc.fillColor('#64748B').fontSize(9).font('Helvetica').text(`Generado: ${new Date().toLocaleString('es-PE')}`, 40, 66);
  doc.restore();
};

const renderTopMetrics = (doc, summary, isFirstPage = false) => {
  if (!isFirstPage) return;

  let y = 98;
  const cardW = 120;
  const space = 8;

  drawMetricCard(doc, 40, y, cardW, 42, 'Total', `${summary.total}`, '#2563EB');
  drawMetricCard(doc, 40 + cardW + space, y, cardW, 42, 'Área con más registros', summary.areaMayor, '#14B8A6');
  drawMetricCard(doc, 40 + (cardW + space) * 2, y, cardW, 42, 'Prioridad dominante', summary.prioridadMayor, '#F59E0B');
  drawMetricCard(doc, 40 + (cardW + space) * 3, y, cardW, 42, 'Estado dominante', summary.estadoMayor, '#8B5CF6');

  doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text('Detalle del reporte', 40, y + 54);
  doc.y = y + 66;
};

const getItemCardHeight = (doc, item, width) => {
  const entries = Object.entries(item)
    .filter(([key]) => !['__v', '_id', 'id'].includes(key))
    .slice(0, 6);

  const baseHeight = 58;
  let extraHeight = 0;

  entries.forEach(([key, value]) => {
    const valueText = formatValue(value);
    const textHeight = doc.heightOfString(valueText, { width: width - 150, align: 'left' });
    extraHeight += Math.max(textHeight + 4, 14);
  });

  return baseHeight + extraHeight + 10;
};

const renderGenericItem = (doc, item, idx, width, tipo, isFirstPage) => {
  const x = 40;
  const normalized = normalizeItem(item);
  const entries = Object.entries(normalized).slice(0, 6);
  const cardHeight = getItemCardHeight(doc, normalized, width);

  if (doc.y + cardHeight > 720) {
    doc.addPage();
    renderPDFHeader(doc, tipo, false);
    doc.y = 40;
  }

  const y = doc.y;

  doc.save();
  doc.fillColor('#F8FAFC').strokeColor('#BFDBFE').lineWidth(1);
  doc.roundedRect(x, y, width, cardHeight, 8).fillAndStroke();
  doc.restore();

  doc.fillColor('#1E3A8A').fontSize(10).font('Helvetica-Bold').text(`${idx + 1}. ${getPrimaryLabel(item)}`, x + 14, y + 12, { width: width - 28 });
  doc.fillColor('#334155').fontSize(8).font('Helvetica').text(`Registro ${idx + 1}`, x + 14, y + 28, { width: width - 28 });

  let lineY = y + 46;
  entries.forEach(([key, value]) => {
    const valueText = formatValue(value);
    doc.fillColor('#0F172A').fontSize(8).font('Helvetica-Bold').text(`${key}:`, x + 14, lineY, { width: 120 });
    doc.fillColor('#475569').fontSize(8).font('Helvetica').text(valueText, x + 135, lineY, { width: width - 150, lineGap: 2 });
    const wrappedHeight = doc.heightOfString(valueText, { width: width - 150, align: 'left' });
    lineY += Math.max(wrappedHeight + 4, 14);
  });

  doc.y = y + cardHeight + 8;
};

// Construye el conjunto de datos segun el tipo de reporte solicitado
const construirDatos = async (tipo, filtros = {}) => {
  switch (tipo) {
    case 'Incidencias del mes':
      return Incidencia.find(filtros).populate('responsable guardia');
    case 'Incidentes por area':
      return Incidencia.aggregate([{ $group: { _id: '$area', total: { $sum: 1 } } }]);
    case 'Incidentes criticos':
      return Incidencia.find({ ...filtros, prioridad: 'Critica' }).populate('responsable guardia');
    case 'Equipos con mas fallas':
      return Incidencia.aggregate([
        { $match: { tipo: 'Equipo averiado' } },
        { $group: { _id: '$equipoInvolucrado', fallas: { $sum: 1 } } },
        { $sort: { fallas: -1 } },
      ]);
    case 'Personal con mas incidencias':
      return Incidencia.aggregate([
        { $group: { _id: '$responsable', total: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]);
    case 'Guardias registradas':
      return Guardia.find(filtros).populate('jefeGuardia incidencias');
    default:
      return [];
  }
};

// @desc    Generar y descargar reporte en Excel
// @route   GET /api/reportes/excel/:tipo
const generarExcel = asyncHandler(async (req, res) => {
  const { tipo } = req.params;
  const datos = await construirDatos(tipo, req.query);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'MineTrack 360';
  const sheet = workbook.addWorksheet(tipo.substring(0, 30));

  if (datos.length > 0) {
    const flat = JSON.parse(JSON.stringify(datos));
    const columnas = Object.keys(flat[0]).filter((k) => k !== '__v');
    sheet.columns = columnas.map((c) => ({ header: c.toUpperCase(), key: c, width: 22 }));
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
    flat.forEach((row) => sheet.addRow(row));
  } else {
    sheet.addRow(['Sin datos disponibles para este reporte']);
  }

  await Reporte.create({ tipo, formato: 'Excel', filtros: req.query, generadoPor: req.usuario._id });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${tipo.replace(/\s+/g, '_')}.xlsx`);
  await workbook.xlsx.write(res);
  res.end();
});

// @desc    Generar y descargar reporte en PDF
// @route   GET /api/reportes/pdf/:tipo
const generarPDF = asyncHandler(async (req, res) => {
  const { tipo } = req.params;
  const datos = await construirDatos(tipo, req.query);
  const flat = JSON.parse(JSON.stringify(datos));

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=${tipo.replace(/\s+/g, '_')}.pdf`);

  const doc = new PDFDocument({ size: 'A4', margin: 40, layout: 'portrait' });
  doc.pipe(res);

  renderPDFHeader(doc, tipo, true);
  const summary = buildSummary(flat, tipo);
  renderTopMetrics(doc, summary, true);

  if (flat.length === 0) {
    doc.fillColor('#475569').fontSize(10).text('Sin datos disponibles para este reporte.', 40, doc.y + 10);
  } else {
    flat.forEach((item, idx) => {
      renderGenericItem(doc, item, idx, 515, tipo, true);
    });
  }

  await Reporte.create({ tipo, formato: 'PDF', filtros: req.query, generadoPor: req.usuario._id });

  doc.end();
});

module.exports = { generarExcel, generarPDF };
