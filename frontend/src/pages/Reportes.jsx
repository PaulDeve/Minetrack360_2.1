import { FileSpreadsheet, FileText, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { reporteService } from '../api/services';

const REPORTES = [
  { tipo: 'Incidencias del mes', descripcion: 'Listado completo de incidencias registradas en el periodo actual.' },
  { tipo: 'Equipos con mas fallas', descripcion: 'Ranking de maquinaria con mayor cantidad de averías reportadas.' },
  { tipo: 'Personal con mas incidencias', descripcion: 'Trabajadores con mayor participación en incidencias registradas.' },
  { tipo: 'Guardias registradas', descripcion: 'Historial completo de guardias por turno y área.' },
  { tipo: 'Incidentes por area', descripcion: 'Distribución de incidentes agrupados por área operativa.' },
  { tipo: 'Incidentes criticos', descripcion: 'Incidencias clasificadas con prioridad crítica.' },
];

const descargar = async (url, nombre, tipo = 'download') => {
  try {
    const token = localStorage.getItem('mt360_token');
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error('No se pudo generar el reporte');
    const blob = await res.blob();
    const objectUrl = window.URL.createObjectURL(blob);

    if (tipo === 'preview') {
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      toast.success('Vista previa abierta');
      return;
    }

    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = nombre;
    link.click();
    toast.success('Reporte descargado');
  } catch {
    toast.error('Error al generar el reporte');
  }
};

const Reportes = () => (
  <div className="space-y-5">
    <p className="text-gray-500 dark:text-gray-400">
      Genera y descarga reportes operativos en formato Excel o PDF, listos para compartir con la gerencia.
    </p>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {REPORTES.map((r) => (
        <div key={r.tipo} className="card flex flex-col justify-between border border-blue-100 dark:border-slate-700">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1.5">{r.tipo}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">{r.descripcion}</p>
          </div>
          <div className="flex gap-2.5">
            <button
              className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm"
              onClick={() => descargar(reporteService.excelUrl(r.tipo), `${r.tipo.replace(/\s+/g, '_')}.xlsx`)}
            >
              <FileSpreadsheet size={16} /> Excel
            </button>
            <button
              className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm"
              onClick={() => descargar(reporteService.pdfUrl(r.tipo), `${r.tipo.replace(/\s+/g, '_')}.pdf`, 'preview')}
            >
              <FileText size={16} /> PDF
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default Reportes;
