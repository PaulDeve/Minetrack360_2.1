const Loader = ({ texto = 'Cargando datos...' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-gray-400">{texto}</p>
  </div>
);

export default Loader;
