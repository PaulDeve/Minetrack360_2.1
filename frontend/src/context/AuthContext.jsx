import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../api/services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('mt360_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('mt360_token');
    if (!token) {
      setCargando(false);
      return;
    }
    authService
      .perfil()
      .then(({ data }) => setUsuario(data.usuario))
      .catch(() => {
        localStorage.removeItem('mt360_token');
        localStorage.removeItem('mt360_usuario');
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  const login = async (correo, password) => {
    const { data } = await authService.login({ correo, password });
    localStorage.setItem('mt360_token', data.token);
    localStorage.setItem('mt360_usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const logout = () => {
    localStorage.removeItem('mt360_token');
    localStorage.removeItem('mt360_usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, cargando }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
