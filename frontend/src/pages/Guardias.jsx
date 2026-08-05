import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Search, Pencil, Trash2, ClipboardList, ChevronDown, ChevronUp, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { guardiaService, personalService } from '../api/services';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import Pagination from '../components/ui/Pagination';

// Los 3 turnos operativos definidos en el caso de estudio (San Rafael - MINSUR S.A.)
const TURNOS = ['Turno 1 (06:00 - 14:00)', 'Turno 2 (14:00 - 22:00)', 'Turno 3 (22:00 - 06:00)'];
// Áreas que reportan durante una guardia, según el libro físico original
const AREAS = ['Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento', 'Seguridad'];

const Guardias = () => {
  const [lista, setLista] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTurno, setFiltroTurno] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [eliminarId, setEliminarId] = useState(null);
  const [expandido, setExpandido] = useState(null);

  const { register, handleSubmit, reset, control } = useForm({
    defaultValues: { reportesPorArea: [{ area: 'Voladura', descripcion: '' }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'reportesPorArea' });

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await guardiaService.listar({
        page: pagina, limit: 6, q: busqueda || undefined, turno: filtroTurno || undefined,
      });
      setLista(data.data);
      setTotalPaginas(data.pagination.pages);
    } catch {
      toast.error('Error al cargar las guardias');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    personalService.listar({ limit: 100 }).then(({ data }) => setPersonal(data.data)).catch(() => {});
  }, []);

  useEffect(() => { cargar(); }, [pagina, busqueda, filtroTurno]);

  const abrirCrear = () => {
    setEditando(null);
    reset({
      fecha: new Date().toISOString().slice(0, 10),
      turno: TURNOS[0],
      duracionEntregaMinutos: 15,
      reportesPorArea: [{ area: 'Voladura', descripcion: '' }],
    });
    setModalAbierto(true);
  };

  const abrirEditar = (item) => {
    setEditando(item);
    reset({
      ...item,
      fecha: item.fecha?.slice(0, 10),
      jefeGuardia: item.jefeGuardia?._id,
      reportesPorArea: item.reportesPorArea?.length
        ? item.reportesPorArea.map((r) => ({ area: r.area, descripcion: r.descripcion, personalACargo: r.personalACargo?._id }))
        : [{ area: 'Voladura', descripcion: '' }],
    });
    setModalAbierto(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editando) {
        await guardiaService.actualizar(editando._id, formData);
        toast.success('Guardia actualizada');
      } else {
        await guardiaService.crear(formData);
        toast.success('Guardia registrada');
      }
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar');
    }
  };

  const confirmarEliminar = async () => {
    try {
      await guardiaService.eliminar(eliminarId);
      toast.success('Guardia eliminada');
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
            <input className="input-field pl-10" placeholder="Buscar en los reportes del turno..." value={busqueda} onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }} />
          </div>
          <select className="input-field max-w-[220px]" value={filtroTurno} onChange={(e) => { setPagina(1); setFiltroTurno(e.target.value); }}>
            <option value="">Todos los turnos</option>
            {TURNOS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={abrirCrear}>
          <Plus size={18} /> Nueva Guardia
        </button>
      </div>

      <div className="space-y-3">
        {cargando ? <Loader /> : lista.length === 0 ? (
          <div className="card text-center py-10 text-gray-400">No se encontraron guardias registradas.</div>
        ) : lista.map((g) => (
          <div key={g._id} className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 cursor-pointer" onClick={() => setExpandido(expandido === g._id ? null : g._id)}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-700 dark:text-primary-300">
                  <ClipboardList size={18} />
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{g.turno}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(g.fecha).toLocaleDateString('es-PE')} · Jefe de guardia: {g.jefeGuardia?.nombre} {g.jefeGuardia?.apellido} · {g.reportesPorArea?.length || 0} área(s) reportada(s) · {g.incidencias?.length || 0} incidencia(s)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge texto={g.estado} />
                <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500" onClick={(e) => { e.stopPropagation(); abrirEditar(g); }}><Pencil size={15} /></button>
                <button className="p-2 rounded-lg hover:bg-danger-light dark:hover:bg-red-950 text-danger" onClick={(e) => { e.stopPropagation(); setEliminarId(g._id); }}><Trash2 size={15} /></button>
                {expandido === g._id ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
              </div>
            </div>
            {expandido === g._id && (
              <div className="px-5 pb-5 pt-1 border-t border-gray-50 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-300 space-y-3 animate-fade-in">
                {g.observacionesGenerales && <p><span className="font-medium">Observaciones generales: </span>{g.observacionesGenerales}</p>}
                {g.reportesPorArea?.map((r, idx) => (
                  <div key={idx} className="border border-gray-100 dark:border-gray-800 rounded-xl p-3">
                    <p className="font-semibold text-gray-800 dark:text-gray-100 mb-1">
                      Personal de {r.area}
                      {r.personalACargo && <span className="font-normal text-gray-400"> — {r.personalACargo.nombre} {r.personalACargo.apellido}</span>}
                    </p>
                    <p className="text-sm">{r.descripcion}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />

      <Modal abierto={modalAbierto} onClose={() => setModalAbierto(false)} titulo={editando ? 'Editar Guardia' : 'Nueva Guardia'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><label className="label-field">Fecha</label><input type="date" className="input-field" {...register('fecha', { required: true })} /></div>
            <div><label className="label-field">Turno</label>
              <select className="input-field" {...register('turno', { required: true })}>
                {TURNOS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="label-field">Jefe de Guardia</label>
              <select className="input-field" {...register('jefeGuardia', { required: true })}>
                <option value="">Seleccionar...</option>
                {personal.map((p) => <option key={p._id} value={p._id}>{p.nombre} {p.apellido}</option>)}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label-field !mb-0">Reportes por área (inducción y reparto de guardia)</label>
              <button type="button" className="text-sm text-primary-700 dark:text-primary-300 font-medium flex items-center gap-1" onClick={() => append({ area: 'Voladura', descripcion: '' })}>
                <Plus size={15} /> Agregar área
              </button>
            </div>
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-3 relative">
                  {fields.length > 1 && (
                    <button type="button" className="absolute top-2 right-2 text-gray-400 hover:text-danger" onClick={() => remove(index)}>
                      <X size={16} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2 pr-6">
                    <div>
                      <label className="label-field !mb-1 !text-xs">Área</label>
                      <select className="input-field" {...register(`reportesPorArea.${index}.area`, { required: true })}>
                        {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label-field !mb-1 !text-xs">Personal a cargo</label>
                      <select className="input-field" {...register(`reportesPorArea.${index}.personalACargo`)}>
                        <option value="">Sin especificar</option>
                        {personal.map((p) => <option key={p._id} value={p._id}>{p.nombre} {p.apellido}</option>)}
                      </select>
                    </div>
                  </div>
                  <label className="label-field !mb-1 !text-xs">Descripción del reporte</label>
                  <textarea rows={2} className="input-field" placeholder="Ej: Se realizó la inspección de los frentes programados para voladura..." {...register(`reportesPorArea.${index}.descripcion`, { required: true })} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label-field">Observaciones generales del turno</label>
            <textarea rows={2} className="input-field" {...register('observacionesGenerales')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label-field">Estado</label>
              <select className="input-field" {...register('estado')}>
                <option value="Abierta">Abierta</option>
                <option value="Cerrada">Cerrada</option>
              </select>
            </div>
            <div><label className="label-field">Duración de entrega de guardia (min)</label>
              <input type="number" className="input-field" {...register('duracionEntregaMinutos')} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button type="button" className="btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">{editando ? 'Guardar cambios' : 'Registrar'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog abierto={!!eliminarId} onClose={() => setEliminarId(null)} onConfirm={confirmarEliminar} mensaje="¿Deseas eliminar esta guardia y todas sus incidencias asociadas?" />
    </div>
  );
};

export default Guardias;
