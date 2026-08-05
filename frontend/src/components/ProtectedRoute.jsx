import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './ui/Loader';

const ProtectedRoute = ({ children, rolesPermitidos }) => {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader texto="Verificando sesión..." />
      </div>
    );
  }

  if (!usuario) return <Navigate to="/login" replace />;

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
