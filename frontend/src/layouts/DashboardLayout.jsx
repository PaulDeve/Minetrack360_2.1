import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';

const titulos = {
  '/': 'Panel Principal',
  '/guardias': 'Gestión de Guardias',
  '/incidencias': 'Gestión de Incidencias',
  '/personal': 'Gestión de Personal',
  '/equipos': 'Gestión de Equipos',
  '/permisos-trabajo': 'Permisos de Trabajo (PETAR / IPERC / ATS)',
  '/checklists': 'Checklists de Pre-uso de Equipos',
  '/reportes': 'Reportes y Exportación',
};

const DashboardLayout = () => {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const location = useLocation();
  const titulo = titulos[location.pathname] || 'MineTrack 360';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar abierto={sidebarAbierto} onClose={() => setSidebarAbierto(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setSidebarAbierto(true)} titulo={titulo} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
