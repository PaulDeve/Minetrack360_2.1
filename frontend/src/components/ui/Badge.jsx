const estilos = {
  Pendiente: 'bg-warning-light text-warning-dark dark:bg-yellow-950 dark:text-yellow-300',
  'En proceso': 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300',
  Resuelto: 'bg-success-light text-success-dark dark:bg-green-950 dark:text-green-300',
  Abierta: 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300',
  Cerrada: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  Baja: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  Media: 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300',
  Alta: 'bg-warning-light text-warning-dark dark:bg-yellow-950 dark:text-yellow-300',
  Critica: 'bg-danger-light text-danger-dark dark:bg-red-950 dark:text-red-300',
  Activo: 'bg-success-light text-success-dark dark:bg-green-950 dark:text-green-300',
  Inactivo: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  Operativo: 'bg-success-light text-success-dark dark:bg-green-950 dark:text-green-300',
  Averiado: 'bg-danger-light text-danger-dark dark:bg-red-950 dark:text-red-300',
  'En mantenimiento': 'bg-warning-light text-warning-dark dark:bg-yellow-950 dark:text-yellow-300',
  'De baja': 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  // Niveles de riesgo (PermisoTrabajo / IPERC)
  Bajo: 'bg-success-light text-success-dark dark:bg-green-950 dark:text-green-300',
  Medio: 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300',
  Alto: 'bg-warning-light text-warning-dark dark:bg-yellow-950 dark:text-yellow-300',
  Critico: 'bg-danger-light text-danger-dark dark:bg-red-950 dark:text-red-300',
  // Resultado de checklist de pre-uso
  Apto: 'bg-success-light text-success-dark dark:bg-green-950 dark:text-green-300',
  'Apto con observaciones': 'bg-warning-light text-warning-dark dark:bg-yellow-950 dark:text-yellow-300',
  'No apto - fuera de servicio': 'bg-danger-light text-danger-dark dark:bg-red-950 dark:text-red-300',
  // Estado de permiso de trabajo
  Vigente: 'bg-success-light text-success-dark dark:bg-green-950 dark:text-green-300',
  Vencido: 'bg-danger-light text-danger-dark dark:bg-red-950 dark:text-red-300',
  Suspendido: 'bg-warning-light text-warning-dark dark:bg-yellow-950 dark:text-yellow-300',
};

const Badge = ({ texto }) => (
  <span className={`badge ${estilos[texto] || 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'}`}>
    {texto}
  </span>
);

export default Badge;
