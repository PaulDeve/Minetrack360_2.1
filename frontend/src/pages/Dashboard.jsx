import { useEffect, useState } from 'react';
import {
  ClipboardList,
  AlertTriangle,
  ShieldAlert,
  Wrench,
  Users,
  Clock,
  Activity,
  TrendingDown,
  Gauge,
  Award,
} from 'lucide-react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import toast from 'react-hot-toast';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import { dashboardService } from '../api/services';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,0.15)' } }, x: { grid: { display: false } } },
};

const Dashboard = () => {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    dashboardService
      .obtener()
      .then(({ data }) => setDatos(data))
      .catch(() => toast.error('No se pudo cargar el panel principal'))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Loader texto="Cargando panel principal..." />;
  if (!datos) return null;

  const { tarjetas, graficos, ultimosReportes, alertasRecientes, seguridad } = datos;

  const areaData = {
    labels: graficos.incidenciasPorArea.map((a) => a._id),
    datasets: [{ data: graficos.incidenciasPorArea.map((a) => a.total), backgroundColor: '#2456f0', borderRadius: 6 }],
  };

  const turnoData = {
    labels: graficos.incidenciasPorTurno.map((t) => t._id),
    datasets: [{ data: graficos.incidenciasPorTurno.map((t) => t.total), backgroundColor: ['#2456f0', '#1a3fc4', '#0a1a4d'] }],
  };

  const gravedadColors = { Baja: '#94a3b8', Media: '#2456f0', Alta: '#ca8a04', Critica: '#dc2626' };
  const gravedadData = {
    labels: graficos.incidenciasPorGravedad.map((g) => g._id),
    datasets: [
      {
        data: graficos.incidenciasPorGravedad.map((g) => g.total),
        backgroundColor: graficos.incidenciasPorGravedad.map((g) => gravedadColors[g._id] || '#94a3b8'),
      },
    ],
  };

  const mesData = {
    labels: graficos.incidentesPorMes.map((m) => m._id),
    datasets: [
      {
        label: 'Incidentes',
        data: graficos.incidentesPorMes.map((m) => m.total),
        borderColor: '#2456f0',
        backgroundColor: 'rgba(36,86,240,0.15)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Tarjetas resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={ClipboardList} label="Total Reportes" value={tarjetas.totalReportes} color="blue" />
        <StatCard icon={AlertTriangle} label="Total Incidencias" value={tarjetas.totalIncidencias} color="yellow" />
        <StatCard icon={ShieldAlert} label="Incidencias Críticas" value={tarjetas.incidenciasCriticas} color="red" />
        <StatCard icon={Wrench} label="Equipos Averiados" value={tarjetas.equiposAveriados} color="red" />
        <StatCard icon={Users} label="Personal Activo" value={tarjetas.personalActivo} color="green" />
        <StatCard icon={Clock} label="Reportes Pendientes" value={tarjetas.reportesPendientes} color="gray" />
      </div>

      {/* Indicadores de Seguridad Minera (KPIs normativos) */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
          <Gauge size={18} className="text-primary-700 dark:text-primary-300" /> Indicadores de Seguridad Minera
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={Activity}
            label="Índice de Frecuencia (IF)"
            value={seguridad.kpis.indiceFrecuencia}
            color="red"
            hint="Accidentes incapacitantes x 1,000,000 / horas-hombre"
          />
          <StatCard
            icon={TrendingDown}
            label="Índice de Severidad (IS)"
            value={seguridad.kpis.indiceSeveridad}
            color="yellow"
            hint="Días perdidos x 1,000,000 / horas-hombre"
          />
          <StatCard
            icon={Gauge}
            label="Índice de Accidentabilidad (IA)"
            value={seguridad.kpis.indiceAccidentabilidad}
            color="blue"
            hint={`${seguridad.kpis.accidentesIncapacitantes} accidente(s) · ${seguridad.kpis.totalHorasHombre.toLocaleString('es-PE')} horas-hombre`}
          />
        </div>
      </div>

      {/* Graficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Incidencias por Área</h3>
          <Bar data={areaData} options={chartOptions} />
        </div>
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Incidencias por Turno</h3>
          <Doughnut data={turnoData} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Incidencias por Gravedad</h3>
          <Doughnut data={gravedadData} />
        </div>
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Incidentes por Mes</h3>
          <Line data={mesData} options={chartOptions} />
        </div>
      </div>

      {/* Tablas inferiores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Últimos Reportes Registrados</h3>
          <div className="space-y-3">
            {ultimosReportes.length === 0 && <p className="text-sm text-gray-400">Sin registros aún.</p>}
            {ultimosReportes.map((g) => (
              <div key={g._id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                    {g.turno}
                  </p>
                  <p className="text-xs text-gray-400">
                    Jefe de guardia: {g.jefeGuardia?.nombre} {g.jefeGuardia?.apellido} · {new Date(g.fecha).toLocaleDateString('es-PE')} · {g.reportesPorArea?.length || 0} área(s) reportada(s)
                  </p>
                </div>
                <Badge texto={g.estado} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Alertas Recientes (Alta / Crítica)</h3>
          <div className="space-y-3">
            {alertasRecientes.length === 0 && <p className="text-sm text-gray-400">No hay alertas recientes.</p>}
            {alertasRecientes.map((i) => (
              <div key={i._id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{i.tipo}</p>
                  <p className="text-xs text-gray-400 line-clamp-1">{i.descripcion}</p>
                </div>
                <Badge texto={i.prioridad} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alertas de cumplimiento normativo */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Award size={16} className="text-warning-dark" /> Certificaciones por Vencer (30 días)
        </h3>
        <div className="space-y-3">
          {seguridad.certificacionesPorVencer.length === 0 && (
            <p className="text-sm text-gray-400">No hay certificaciones por vencer en los próximos 30 días.</p>
          )}
          {seguridad.certificacionesPorVencer.map((c, idx) => {
            const vencida = new Date(c.fechaVencimiento) < new Date();
            return (
              <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{c.nombre} {c.apellido} — {c.certificacion}</p>
                  <p className="text-xs text-gray-400">{c.codigo} · {c.area}</p>
                </div>
                <Badge texto={vencida ? 'Critico' : 'Alto'} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
