import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Mountain, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  const onSubmit = async (data) => {
    setCargando(true);
    try {
      await login(data.correo, data.password);
      toast.success('Bienvenido a MineTrack 360');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Credenciales inválidas');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      {/* Panel izquierdo - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-950 via-primary-900 to-primary-800 relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-300 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-400 rounded-full blur-3xl" />
        </div>
        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary-500 flex items-center justify-center">
            <Mountain size={24} />
          </div>
          <span className="font-bold text-xl">MineTrack 360</span>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Gestión inteligente de guardias e incidencias mineras
          </h2>
          <p className="text-primary-200 text-lg">
            Reemplaza los reportes físicos por un sistema digital en tiempo real, diseñado para las
            operaciones de MINSUR S.A.
          </p>
        </div>
        <p className="relative text-primary-300 text-sm">© 2026 MINSUR S.A. — Todos los derechos reservados</p>
      </div>

      {/* Panel derecho - formulario */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-primary-700 flex items-center justify-center text-white">
              <Mountain size={20} />
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">MineTrack 360</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Iniciar sesión</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label-field">Correo electrónico</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  placeholder="correo@minetrack360.com"
                  className="input-field pl-11"
                  {...register('correo', { required: 'El correo es obligatorio' })}
                />
              </div>
              {errors.correo && <p className="text-danger text-xs mt-1">{errors.correo.message}</p>}
            </div>

            <div>
              <label className="label-field">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type={verPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field pl-11 pr-11"
                  {...register('password', { required: 'La contraseña es obligatoria' })}
                />
                <button
                  type="button"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setVerPassword((v) => !v)}
                >
                  {verPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-danger text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={cargando} className="btn-primary w-full flex items-center justify-center gap-2">
              {cargando && <Loader2 size={18} className="animate-spin" />}
              {cargando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <div className="mt-8 p-4 rounded-xl bg-primary-50 dark:bg-primary-950/50 border border-primary-100 dark:border-primary-900 text-sm text-primary-800 dark:text-primary-200">
            <p className="font-medium mb-1">Credenciales de prueba</p>
            <p>admin@minetrack360.com / admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
