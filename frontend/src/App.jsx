import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Guardias from './pages/Guardias';
import Incidencias from './pages/Incidencias';
import Personal from './pages/Personal';
import Equipos from './pages/Equipos';
import PermisosTrabajo from './pages/PermisosTrabajo';
import ChecklistEquipos from './pages/ChecklistEquipos';
import Reportes from './pages/Reportes';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="guardias" element={<Guardias />} />
              <Route path="incidencias" element={<Incidencias />} />
              <Route path="personal" element={<Personal />} />
              <Route path="equipos" element={<Equipos />} />
              <Route path="permisos-trabajo" element={<PermisosTrabajo />} />
              <Route path="checklists" element={<ChecklistEquipos />} />
              <Route path="reportes" element={<Reportes />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
