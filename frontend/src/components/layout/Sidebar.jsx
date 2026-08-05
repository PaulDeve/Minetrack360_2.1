import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  AlertTriangle,
  Users,
  Truck,
  FileBarChart,
  Mountain,
  X,
  ShieldAlert,
  ClipboardCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const items = [
  { to: '/', label: 'Panel Principal', icon: LayoutDashboard, end: true },
  { to: '/guardias', label: 'Guardias', icon: ClipboardList },
  { to: '/incidencias', label: 'Incidencias', icon: AlertTriangle },
  { to: '/personal', label: 'Personal', icon: Users },
  { to: '/equipos', label: 'Equipos', icon: Truck },
];

const itemsSeguridad = [
  { to: '/permisos-trabajo', label: 'Permisos de Trabajo', icon: ShieldAlert },
  { to: '/checklists', label: 'Checklists Pre-uso', icon: ClipboardCheck },
];

const itemsReportes = [
  { to: '/reportes', label: 'Reportes', icon: FileBarChart },
];

const Sidebar = ({ abierto, onClose }) => {
  const { usuario } = useAuth();

  return (
    <>
      {abierto && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-primary-950 text-white flex flex-col transition-transform duration-300 ${
          abierto ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center">
              <Mountain size={20} />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">MineTrack 360</p>
              <p className="text-[11px] text-primary-300 leading-tight">MINSUR S.A.</p>
            </div>
          </div>
          <button className="lg:hidden text-primary-200" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-primary-200 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          <p className="px-3.5 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-primary-400">
            Seguridad y Cumplimiento
          </p>
          {itemsSeguridad.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-primary-200 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          <p className="px-3.5 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-primary-400">
            Análisis
          </p>
          {itemsReportes.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-primary-200 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-sm font-semibold">
              {usuario?.nombre?.[0]}
              {usuario?.apellido?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {usuario?.nombre} {usuario?.apellido}
              </p>
              <p className="text-xs text-primary-300 truncate">{usuario?.rol}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
