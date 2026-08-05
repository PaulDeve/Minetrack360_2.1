import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Search, Trash2, ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { permisoTrabajoService, guardiaService, personalService } from '../api/services';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import Pagination from '../components/ui/Pagination';
import SignaturePad from '../components/ui/SignaturePad';

const TIPOS = ['PETAR', 'IPERC Continuo', 'ATS'];
const AREAS = ['Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento', 'Seguridad'];
const ESTADOS = ['Vigente', 'Cerrado', 'Vencido', 'Suspendido'];

// Matriz de riesgo 5x5 estándar: Probabilidad x Severidad -> nivel de riesgo
const nivelRiesgo = (probabilidad, severidad) => {
  const valor = Number(probabilidad) * Number(severidad);
  if (valor >= 15) return 'Critico';
  if (valor >= 10) return 'Alto';
  if (valor >= 5) return 'Medio';
  return 'Bajo';
};

const PermisosTrabajo = () => {
  const [lista, setLista] = useState([]);
  const [guardias, setGuardias] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [eliminarId, setEliminarId] = useState(null);
  const [expandido, setExpandido] = useState(null);
  const [firma, setFirma] = useState('');

  const { register, handleSubmit, reset, control, watch } = useForm({
    defaultValues: { riesgos: [{ peligro: '', riesgo: '', probabilidad: 3, severidad: 3, medidaControl: '' }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'riesgos' });
  const riesgosActuales = watch('riesgos');

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await permisoTrabajoService.listar({ page: pagina, limit: 6, q: busqueda || undefined, tipo: filtroTipo || undefined });
      setLista(data.data);
      setTotalPaginas(data.pagination.pages);
    } catch {
      toast.error('Error al cargar los permisos de trabajo');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    guardiaService.listar({ limit: 100 }).then(({ data }) => setGuardias(data.data)).catch(() => {});
    personalService.listar({ limit: 100 }).then(({ data }) => setPersonal(data.data)).catch(() => {});
  }, []);

  useEffect(() => { cargar(); }, [pagina, busqueda, filtroTipo]);

  const abrirCrear = () => {
    setFirma('');
    reset({
      tipo: 'PETAR',
      area: 'Voladura',
      horaInicio: '06:00',
      horaFinValidez: '14:00',
      estado: 'Vigente',
      riesgos: [{ peligro: '', riesgo: '', probabilidad: 3, severidad: 3, medidaControl: '' }],
    });
    setModalAbierto(true);
  };

  const onSubmit = async (formData) => {
    try {
      await permisoTrabajoService.crear({ ...formData, firmaSupervisor: firma });
      toast.success('Permiso de trabajo registrado');
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar');
    }
  };

  const confirmarEliminar = async () => {
    try {
      await permisoTrabajoService.eliminar(eliminarId);
      toast.success('Permiso eliminado');
      setEliminarId(null);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar');
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        Permisos Escritos de Trabajo de Alto Riesgo (PETAR), IPERC Continuo y Análisis de Trabajo
        Seguro (ATS), con matriz de riesgo e identificación de peligros previa a la labor.
      </p>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input className="input-field pl-10" placeholder="Buscar por actividad..." value={busqueda} onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }} />
          </div>
          <select className="input-field max-w-[160px]" value={filtroTipo} onChange={(e) => { setPagina(1); setFiltroTipo(e.target.value); }}>
            <option value="">Todos los tipos</option>
            {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={abrirCrear}>
          <Plus size={18} /> Nuevo Permiso
        </button>
      </div>

      <div className="space-y-3">
        {cargando ? <Loader /> : lista.length === 0 ? (
          <div className="card text-center py-10 text-gray-400">No se encontraron permisos de trabajo registrados.</div>
        ) : lista.map((p) => (
          <div key={p._id} className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 cursor-pointer" onClick={() => setExpandido(expandido === p._id ? null : p._id)}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-700 dark:text-primary-300">
                  <ShieldAlert size={18} />
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{p.tipo} — {p.area}</p>
                  <p className="text-xs text-gray-400 line-clamp-1 max-w-md">{p.actividad}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge texto={p.nivelRiesgoMaximo} />
                <Badge texto={p.estado} />
                <button className="p-2 rounded-lg hover:bg-danger-light dark:hover:bg-red-950 text-danger" onClick={(e) => { e.stopPropagation(); setEliminarId(p._id); }}><Trash2 size={15} /></button>
                {expandido === p._id ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
              </div>
            </div>
            {expandido === p._id && (
              <div className="px-5 pb-5 pt-1 border-t border-gray-50 dark:border-gray-800 text-sm space-y-3 animate-fade-in">
                <p className="text-gray-500">
                  Ubicación: <span className="text-gray-700 dark:text-gray-300">{p.ubicacion?.nivel} · {p.ubicacion?.labor} · {p.ubicacion?.veta}</span>
                </p>
                <p className="text-gray-500">
                  Vigencia: <span className="text-gray-700 dark:text-gray-300">{p.horaInicio} — {p.horaFinValidez}</span> · Supervisor: <span className="text-gray-700 dark:text-gray-300">{p.supervisorAutoriza?.nombre} {p.supervisorAutoriza?.apellido}</span>
                </p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 border-b border-gray-100 dark:border-gray-800">
                      <th className="py-1.5 pr-2">Peligro</th>
                      <th className="py-1.5 pr-2">Riesgo</th>
                      <th className="py-1.5 pr-2">Nivel</th>
                      <th className="py-1.5">Medida de control</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.riesgos.map((r, idx) => (
                      <tr key={idx} className="border-b border-gray-50 dark:border-gray-800 last:border-0">
                        <td className="py-1.5 pr-2 text-gray-700 dark:text-gray-300">{r.peligro}</td>
                        <td className="py-1.5 pr-2 text-gray-700 dark:text-gray-300">{r.riesgo}</td>
                        <td className="py-1.5 pr-2"><Badge texto={r.nivelRiesgo || nivelRiesgo(r.probabilidad, r.severidad)} /></td>
                        <td className="py-1.5 text-gray-500 text-xs">{r.medidaControl}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {p.firmaSupervisor && (
                  <div className="pt-1">
                    <p className="text-xs text-gray-400 mb-1">Firma del supervisor que autoriza:</p>
                    <img src={p.firmaSupervisor} alt="Firma" className="h-16 border border-gray-100 dark:border-gray-800 rounded-lg bg-white" />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />

      <Modal abierto={modalAbierto} onClose={() => setModalAbierto(false)} titulo="Nuevo Permiso de Trabajo" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label-field">Tipo de permiso</label>
              <select className="input-field" {...register('tipo', { required: true })}>
                {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="label-field">Área</label>
              <select className="input-field" {...register('area', { required: true })}>
                {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div><label className="label-field">Guardia asociada</label>
              <select className="input-field" {...register('guardia', { required: true })}>
                <option value="">Seleccionar...</option>
                {guardias.map((g) => <option key={g._id} value={g._id}>{new Date(g.fecha).toLocaleDateString('es-PE')} · {g.turno}</option>)}
              </select>
            </div>
            <div><label className="label-field">Supervisor que autoriza</label>
              <select className="input-field" {...register('supervisorAutoriza', { required: true })}>
                <option value="">Seleccionar...</option>
                {personal.map((p) => <option key={p._id} value={p._id}>{p.nombre} {p.apellido}</option>)}
              </select>
            </div>
            <div><label className="label-field">Nivel</label><input className="input-field" placeholder="Ej: Nv. 480" {...register('ubicacion.nivel')} /></div>
            <div><label className="label-field">Labor</label><input className="input-field" placeholder="Ej: Frente Ta-12" {...register('ubicacion.labor')} /></div>
            <div><label className="label-field">Veta</label><input className="input-field" {...register('ubicacion.veta')} /></div>
            <div><label className="label-field">Estado</label>
              <select className="input-field" {...register('estado')}>
                {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div><label className="label-field">Hora de inicio</label><input type="time" className="input-field" {...register('horaInicio', { required: true })} /></div>
            <div><label className="label-field">Hora fin de validez</label><input type="time" className="input-field" {...register('horaFinValidez', { required: true })} /></div>
          </div>

          <div>
            <label className="label-field">Actividad a realizar</label>
            <textarea rows={2} className="input-field" {...register('actividad', { required: true })} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label-field !mb-0">Identificación de peligros y matriz de riesgo</label>
              <button type="button" className="text-sm text-primary-700 dark:text-primary-300 font-medium flex items-center gap-1" onClick={() => append({ peligro: '', riesgo: '', probabilidad: 3, severidad: 3, medidaControl: '' })}>
                <Plus size={15} /> Agregar riesgo
              </button>
            </div>
            <div className="space-y-3">
              {fields.map((field, index) => {
                const prob = riesgosActuales?.[index]?.probabilidad ?? 3;
                const sev = riesgosActuales?.[index]?.severidad ?? 3;
                return (
                  <div key={field.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                      <input className="input-field" placeholder="Peligro (fuente de daño)" {...register(`riesgos.${index}.peligro`, { required: true })} />
                      <input className="input-field" placeholder="Riesgo (posible consecuencia)" {...register(`riesgos.${index}.riesgo`, { required: true })} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2 items-end">
                      <div>
                        <label className="label-field !mb-1 !text-xs">Probabilidad (1-5)</label>
                        <input type="number" min={1} max={5} className="input-field" {...register(`riesgos.${index}.probabilidad`, { required: true, min: 1, max: 5 })} />
                      </div>
                      <div>
                        <label className="label-field !mb-1 !text-xs">Severidad (1-5)</label>
                        <input type="number" min={1} max={5} className="input-field" {...register(`riesgos.${index}.severidad`, { required: true, min: 1, max: 5 })} />
                      </div>
                      <div className="col-span-2 flex items-center gap-2">
                        <span className="text-xs text-gray-400">Nivel de riesgo:</span>
                        <Badge texto={nivelRiesgo(prob, sev)} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input className="input-field flex-1" placeholder="Medida de control propuesta" {...register(`riesgos.${index}.medidaControl`, { required: true })} />
                      {fields.length > 1 && (
                        <button type="button" className="text-gray-400 hover:text-danger px-2" onClick={() => remove(index)}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <SignaturePad value={firma} onChange={setFirma} label="Firma del supervisor que autoriza" />

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button type="button" className="btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">Registrar</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog abierto={!!eliminarId} onClose={() => setEliminarId(null)} onConfirm={confirmarEliminar} mensaje="¿Deseas eliminar este permiso de trabajo?" />
    </div>
  );
};

export default PermisosTrabajo;
