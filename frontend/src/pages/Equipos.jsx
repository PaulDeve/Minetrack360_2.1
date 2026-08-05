import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, Pencil, Trash2, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { equipoService } from '../api/services';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import Pagination from '../components/ui/Pagination';
import { useAuth } from '../context/AuthContext';

const TIPOS = ['Jumbo', 'Scooptram', 'Volquete', 'Compresor', 'Perforadora', 'Excavadora', 'Otro'];
const ESTADOS = ['Operativo', 'En mantenimiento', 'Averiado', 'De baja'];

const Equipos = () => {
  const { usuario } = useAuth();
  const puedeGestionar = ['Administrador', 'Jefe de Operaciones', 'Mantenimiento'].includes(usuario?.rol);

  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [eliminarId, setEliminarId] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await equipoService.listar({
        page: pagina, limit: 8, q: busqueda || undefined, estado: filtroEstado || undefined,
      });
      setLista(data.data);
      setTotalPaginas(data.pagination.pages);
    } catch {
      toast.error('Error al cargar los equipos');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, [pagina, busqueda, filtroEstado]);

  const abrirCrear = () => { setEditando(null); reset({}); setModalAbierto(true); };
  const abrirEditar = (item) => {
    setEditando(item);
    reset({
      ...item,
      ultimoMantenimiento: item.ultimoMantenimiento ? item.ultimoMantenimiento.slice(0, 10) : '',
      proximoMantenimiento: item.proximoMantenimiento ? item.proximoMantenimiento.slice(0, 10) : '',
    });
    setModalAbierto(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editando) {
        await equipoService.actualizar(editando._id, formData);
        toast.success('Equipo actualizado');
      } else {
        await equipoService.crear(formData);
        toast.success('Equipo registrado');
      }
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar');
    }
  };

  const confirmarEliminar = async () => {
    try {
      await equipoService.eliminar(eliminarId);
      toast.success('Equipo eliminado');
      setEliminarId(null);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input className="input-field pl-10" placeholder="Buscar por nombre o código..." value={busqueda} onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }} />
          </div>
          <select className="input-field max-w-[180px]" value={filtroEstado} onChange={(e) => { setPagina(1); setFiltroEstado(e.target.value); }}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        {puedeGestionar && (
          <button className="btn-primary flex items-center gap-2" onClick={abrirCrear}>
            <Plus size={18} /> Nuevo Equipo
          </button>
        )}
      </div>

      <div className="card !p-0 overflow-x-auto">
        {cargando ? <Loader /> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="px-5 py-3 font-medium">Equipo</th>
                <th className="px-5 py-3 font-medium">Código</th>
                <th className="px-5 py-3 font-medium">Tipo</th>
                <th className="px-5 py-3 font-medium">Modelo</th>
                <th className="px-5 py-3 font-medium">Horas</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((eq) => (
                <tr key={eq._id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-700 dark:text-primary-300">
                        <Truck size={15} />
                      </div>
                      <span className="font-medium text-gray-800 dark:text-gray-100">{eq.nombre}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{eq.codigo}</td>
                  <td className="px-5 py-3 text-gray-500">{eq.tipo}</td>
                  <td className="px-5 py-3 text-gray-500">{eq.modelo || '—'}</td>
                  <td className="px-5 py-3 text-gray-500">{eq.horasTrabajadas} h</td>
                  <td className="px-5 py-3"><Badge texto={eq.estado} /></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500" onClick={() => abrirEditar(eq)}><Pencil size={15} /></button>
                      {usuario?.rol === 'Administrador' && (
                        <button className="p-2 rounded-lg hover:bg-danger-light dark:hover:bg-red-950 text-danger" onClick={() => setEliminarId(eq._id)}><Trash2 size={15} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-gray-400">No se encontraron equipos.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />

      <Modal abierto={modalAbierto} onClose={() => setModalAbierto(false)} titulo={editando ? 'Editar Equipo' : 'Nuevo Equipo'}>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label-field">Código</label><input className="input-field" {...register('codigo', { required: true })} /></div>
          <div><label className="label-field">Tipo</label>
            <select className="input-field" {...register('tipo', { required: true })}>
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="label-field">Nombre</label><input className="input-field" {...register('nombre', { required: true })} /></div>
          <div><label className="label-field">Modelo</label><input className="input-field" {...register('modelo')} /></div>
          <div><label className="label-field">Serie</label><input className="input-field" {...register('serie')} /></div>
          <div><label className="label-field">Horas trabajadas</label><input type="number" step="0.1" className="input-field" {...register('horasTrabajadas')} /></div>
          <div><label className="label-field">Estado</label>
            <select className="input-field" {...register('estado')}>
              {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div><label className="label-field">Último mantenimiento</label><input type="date" className="input-field" {...register('ultimoMantenimiento')} /></div>
          <div><label className="label-field">Próximo mantenimiento</label><input type="date" className="input-field" {...register('proximoMantenimiento')} /></div>
          <div className="sm:col-span-2"><label className="label-field">Observaciones</label><textarea rows={3} className="input-field" {...register('observaciones')} /></div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">{editando ? 'Guardar cambios' : 'Registrar'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog abierto={!!eliminarId} onClose={() => setEliminarId(null)} onConfirm={confirmarEliminar} mensaje="¿Deseas eliminar este equipo? Esta acción no se puede deshacer." />
    </div>
  );
};

export default Equipos;
