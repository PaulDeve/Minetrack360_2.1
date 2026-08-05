import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, Pencil, Trash2, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { incidenciaService, guardiaService, personalService, equipoService } from '../api/services';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import Pagination from '../components/ui/Pagination';

const TIPOS = ['Accidente', 'Incidente', 'Condicion insegura', 'Observacion preventiva', 'Equipo averiado', 'Otros'];
const AREAS = ['Seguridad', 'Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento', 'Operaciones'];
const PRIORIDADES = ['Baja', 'Media', 'Alta', 'Critica'];
const ESTADOS = ['Pendiente', 'En proceso', 'Resuelto'];

const Incidencias = () => {
  const [lista, setLista] = useState([]);
  const [guardias, setGuardias] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtroPrioridad, setFiltroPrioridad] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [eliminarId, setEliminarId] = useState(null);
  const [archivos, setArchivos] = useState([]);

  const { register, handleSubmit, reset, watch } = useForm();
  const tipoSeleccionado = watch('tipo');

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await incidenciaService.listar({
        page: pagina, limit: 8, q: busqueda || undefined,
        prioridad: filtroPrioridad || undefined, estado: filtroEstado || undefined,
      });
      setLista(data.data);
      setTotalPaginas(data.pagination.pages);
    } catch {
      toast.error('Error al cargar las incidencias');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    guardiaService.listar({ limit: 100 }).then(({ data }) => setGuardias(data.data)).catch(() => {});
    personalService.listar({ limit: 100 }).then(({ data }) => setPersonal(data.data)).catch(() => {});
    equipoService.listar({ limit: 100 }).then(({ data }) => setEquipos(data.data)).catch(() => {});
  }, []);

  useEffect(() => { cargar(); }, [pagina, busqueda, filtroPrioridad, filtroEstado]);

  const abrirCrear = () => { setEditando(null); setArchivos([]); reset({ hora: new Date().toTimeString().slice(0, 5), prioridad: 'Media', estado: 'Pendiente' }); setModalAbierto(true); };
  const abrirEditar = (item) => {
    setEditando(item); setArchivos([]);
    reset({ ...item, guardia: item.guardia?._id, responsable: item.responsable?._id, equipoInvolucrado: item.equipoInvolucrado?._id });
    setModalAbierto(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editando) {
        await incidenciaService.actualizar(editando._id, formData);
        toast.success('Incidencia actualizada');
      } else {
        const fd = new FormData();
        Object.entries(formData).forEach(([k, v]) => v && fd.append(k, v));
        archivos.forEach((f) => fd.append('fotografias', f));
        await incidenciaService.crear(fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Incidencia registrada');
      }
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar');
    }
  };

  const confirmarEliminar = async () => {
    try {
      await incidenciaService.eliminar(eliminarId);
      toast.success('Incidencia eliminada');
      setEliminarId(null);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input className="input-field pl-10" placeholder="Buscar en descripción..." value={busqueda} onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }} />
          </div>
          <select className="input-field max-w-[160px]" value={filtroPrioridad} onChange={(e) => { setPagina(1); setFiltroPrioridad(e.target.value); }}>
            <option value="">Toda prioridad</option>
            {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="input-field max-w-[160px]" value={filtroEstado} onChange={(e) => { setPagina(1); setFiltroEstado(e.target.value); }}>
            <option value="">Todo estado</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={abrirCrear}>
          <Plus size={18} /> Nueva Incidencia
        </button>
      </div>

      <div className="card !p-0 overflow-x-auto">
        {cargando ? <Loader /> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="px-5 py-3 font-medium">Incidencia</th>
                <th className="px-5 py-3 font-medium">Área</th>
                <th className="px-5 py-3 font-medium">Responsable</th>
                <th className="px-5 py-3 font-medium">Prioridad</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((i) => (
                <tr key={i._id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-danger-light dark:bg-red-950 flex items-center justify-center text-danger">
                        <AlertTriangle size={15} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">{i.tipo}</p>
                        <p className="text-xs text-gray-400 line-clamp-1 max-w-xs">{i.descripcion}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{i.area}</td>
                  <td className="px-5 py-3 text-gray-500">{i.responsable?.nombre} {i.responsable?.apellido}</td>
                  <td className="px-5 py-3"><Badge texto={i.prioridad} /></td>
                  <td className="px-5 py-3"><Badge texto={i.estado} /></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      {i.fotografias?.length > 0 && (
                        <a href={i.fotografias[0]} target="_blank" rel="noreferrer" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"><ImageIcon size={15} /></a>
                      )}
                      <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500" onClick={() => abrirEditar(i)}><Pencil size={15} /></button>
                      <button className="p-2 rounded-lg hover:bg-danger-light dark:hover:bg-red-950 text-danger" onClick={() => setEliminarId(i._id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan={6} className="text-center py-10 text-gray-400">No se encontraron incidencias.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />

      <Modal abierto={modalAbierto} onClose={() => setModalAbierto(false)} titulo={editando ? 'Editar Incidencia' : 'Nueva Incidencia'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label-field">Guardia asociada</label>
            <select className="input-field" {...register('guardia', { required: true })}>
              <option value="">Seleccionar...</option>
              {guardias.map((g) => <option key={g._id} value={g._id}>{new Date(g.fecha).toLocaleDateString('es-PE')} · {g.turno}</option>)}
            </select>
          </div>
          <div><label className="label-field">Tipo</label>
            <select className="input-field" {...register('tipo', { required: true })}>
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="label-field">Área</label>
            <select className="input-field" {...register('area', { required: true })}>
              {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div><label className="label-field">Hora</label><input type="time" className="input-field" {...register('hora', { required: true })} /></div>
          <div><label className="label-field">Responsable</label>
            <select className="input-field" {...register('responsable', { required: true })}>
              <option value="">Seleccionar...</option>
              {personal.map((p) => <option key={p._id} value={p._id}>{p.nombre} {p.apellido}</option>)}
            </select>
          </div>
          {tipoSeleccionado === 'Equipo averiado' && (
            <div><label className="label-field">Equipo involucrado</label>
              <select className="input-field" {...register('equipoInvolucrado')}>
                <option value="">Seleccionar...</option>
                {equipos.map((e) => <option key={e._id} value={e._id}>{e.nombre}</option>)}
              </select>
            </div>
          )}
          <div><label className="label-field">Prioridad</label>
            <select className="input-field" {...register('prioridad')}>
              {PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div><label className="label-field">Estado</label>
            <select className="input-field" {...register('estado')}>
              {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2"><label className="label-field">Descripción</label><textarea rows={3} className="input-field" {...register('descripcion', { required: true })} /></div>
          <div className="sm:col-span-2"><label className="label-field">Acción correctiva</label><textarea rows={2} className="input-field" {...register('accionCorrectiva')} /></div>
          {!editando && (
            <div className="sm:col-span-2">
              <label className="label-field">Fotografías (máx. 5)</label>
              <input type="file" multiple accept="image/*" className="input-field" onChange={(e) => setArchivos(Array.from(e.target.files).slice(0, 5))} />
            </div>
          )}
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">{editando ? 'Guardar cambios' : 'Registrar'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog abierto={!!eliminarId} onClose={() => setEliminarId(null)} onConfirm={confirmarEliminar} mensaje="¿Deseas eliminar esta incidencia? Esta acción no se puede deshacer." />
    </div>
  );
};

export default Incidencias;
