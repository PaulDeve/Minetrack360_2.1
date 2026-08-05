import { Menu, Sun, Moon, LogOut, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ onMenuClick, titulo }) => {
  const { usuario, logout } = useAuth();
  const { oscuro, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const salir = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button className="lg:hidden text-gray-500" onClick={onMenuClick}>
          <Menu size={22} />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{titulo}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="Cambiar tema"
        >
          {oscuro ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 relative transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
        </button>
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />
        <div className="hidden sm:block text-right">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{usuario?.nombre}</p>
          <p className="text-xs text-gray-400">{usuario?.rol}</p>
        </div>
        <button
          onClick={salir}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-danger-light hover:text-danger dark:hover:bg-red-950 transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
