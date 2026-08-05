import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Search, Trash2, ClipboardCheck, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { checklistService, equipoService, personalService, guardiaService } from '../api/services';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import Pagination from '../components/ui/Pagination';
import SignaturePad from '../components/ui/SignaturePad';

const TURNOS = ['Turno 1 (06:00 - 14:00)', 'Turno 2 (14:00 - 22:00)', 'Turno 3 (22:00 - 06:00)'];
const RESULTADOS = ['Apto', 'Apto con observaciones', 'No apto - fuera de servicio'];

const ChecklistEquipos = () => {
  const [lista, setLista] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [guardias, setGuardias] = useState([]);
  const [plantillas, setPlantillas] = useState({});
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [eliminarId, setEliminarId] = useState(null);
  const [expandido, setExpandido] = useState(null);
  const [firma, setFirma] = useState('');

  const { register, handleSubmit, reset, control, watch, setValue } = useForm({
    defaultValues: { items: [{ descripcion: '', estado: 'Bueno' }] },
  });
  const { fields, append, remove, replace } = useFieldArray({ control, name: 'items' });
  const equipoSeleccionado = watch('equipo');

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await checklistService.listar({ page: pagina, limit: 6, q: busqueda || undefined });
      setLista(data.data);
      setTotalPaginas(data.pagination.pages);
    } catch {
      toast.error('Error al cargar los checklists');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    equipoService.listar({ limit: 100 }).then(({ data }) => setEquipos(data.data)).catch(() => {});
    personalService.listar({ limit: 100 }).then(({ data }) => setPersonal(data.data)).catch(() => {});
    guardiaService.listar({ limit: 100 }).then(({ data }) => setGuardias(data.data)).catch(() => {});
    checklistService.plantillas().then(({ data }) => setPlantillas(data.data)).catch(() => {});
  }, []);

  useEffect(() => { cargar(); }, [pagina, busqueda]);

  const abrirCrear = () => {
    setFirma('');
    reset({
      fecha: new Date().toISOString().slice(0, 10),
      turno: TURNOS[0],
      resultado: 'Apto',
      items: [{ descripcion: '', estado: 'Bueno' }],
    });
    setModalAbierto(true);
  };

  // Al elegir un equipo, sugerimos automáticamente la plantilla de ítems estándar
  // según su tipo (Jumbo, Scooptram, Volquete, etc.).
  const aplicarPlantilla = () => {
    const eq = equipos.find((e) => e._id === equipoSeleccionado);
    if (!eq) {
      toast.error('Selecciona primero un equipo');
      return;
    }
    const items = (plantillas[eq.tipo] || plantillas.Otro || []).map((descripcion) => ({ descripcion, estado: 'Bueno' }));
    replace(items.length ? items : [{ descripcion: '', estado: 'Bueno' }]);
    toast.success(`Plantilla de ${eq.tipo} aplicada`);
  };

  const onSubmit = async (formData) => {
    try {
      await checklistService.crear({ ...formData, firmaOperador: firma });
      toast.success('Checklist registrado');
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar');
    }
  };

  const confirmarEliminar = async () => {
    try {
      await checklistService.eliminar(eliminarId);
      toast.success('Checklist eliminado');
      setEliminarId(null);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar');
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        Inspección pre-uso diaria del operador antes de poner en marcha un equipo — distinta del
        mantenimiento correctivo/preventivo.
      </p>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
          <input className="input-field pl-10" placeholder="Buscar checklists..." value={busqueda} onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }} />
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={abrirCrear}>
          <Plus size={18} /> Nuevo Checklist
        </button>
      </div>

      <div className="space-y-3">
        {cargando ? <Loader /> : lista.length === 0 ? (
          <div className="card text-center py-10 text-gray-400">No se encontraron checklists registrados.</div>
        ) : lista.map((c) => (
          <div key={c._id} className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 cursor-pointer" onClick={() => setExpandido(expandido === c._id ? null : c._id)}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-700 dark:text-primary-300">
                  <ClipboardCheck size={18} />
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{c.equipo?.nombre} ({c.equipo?.codigo})</p>
                  <p className="text-xs text-gray-400">
                    {c.operador?.nombre} {c.operador?.apellido} · {new Date(c.fecha).toLocaleDateString('es-PE')} · {c.turno}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge texto={c.resultado} />
                <button className="p-2 rounded-lg hover:bg-danger-light dark:hover:bg-red-950 text-danger" onClick={(e) => { e.stopPropagation(); setEliminarId(c._id); }}><Trash2 size={15} /></button>
                {expandido === c._id ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
              </div>
            </div>
            {expandido === c._id && (
              <div className="px-5 pb-5 pt-1 border-t border-gray-50 dark:border-gray-800 text-sm space-y-2 animate-fade-in">
                {c.horometroInicio != null && <p className="text-gray-500">Horómetro de inicio: <span className="text-gray-700 dark:text-gray-300">{c.horometroInicio} h</span></p>}
                <table className="w-full text-sm mt-2">
                  <tbody>
                    {c.items.map((it, idx) => (
                      <tr key={idx} className="border-b border-gray-50 dark:border-gray-800 last:border-0">
                        <td className="py-1.5 pr-3 text-gray-700 dark:text-gray-300">{it.descripcion}</td>
                        <td className="py-1.5 pr-3"><Badge texto={it.estado === 'Bueno' ? 'Apto' : it.estado === 'Malo' ? 'No apto - fuera de servicio' : 'Vigente'} /></td>
                        <td className="py-1.5 text-gray-400 text-xs">{it.observacion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {c.firmaOperador && (
                  <div className="pt-2">
                    <p className="text-xs text-gray-400 mb-1">Firma del operador:</p>
                    <img src={c.firmaOperador} alt="Firma" className="h-16 border border-gray-100 dark:border-gray-800 rounded-lg bg-white" />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />

      <Modal abierto={modalAbierto} onClose={() => setModalAbierto(false)} titulo="Nuevo Checklist de Pre-uso" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Equipo</label>
              <div className="flex gap-2">
                <select className="input-field" {...register('equipo', { required: true })}>
                  <option value="">Seleccionar...</option>
                  {equipos.map((e) => <option key={e._id} value={e._id}>{e.nombre} ({e.codigo})</option>)}
                </select>
                <button type="button" className="btn-secondary whitespace-nowrap !px-3" onClick={aplicarPlantilla}>Usar plantilla</button>
              </div>
            </div>
            <div><label className="label-field">Operador</label>
              <select className="input-field" {...register('operador', { required: true })}>
                <option value="">Seleccionar...</option>
                {personal.map((p) => <option key={p._id} value={p._id}>{p.nombre} {p.apellido}</option>)}
              </select>
            </div>
            <div><label className="label-field">Turno</label>
              <select className="input-field" {...register('turno', { required: true })}>
                {TURNOS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="label-field">Fecha</label><input type="date" className="input-field" {...register('fecha', { required: true })} /></div>
            <div><label className="label-field">Guardia asociada (opcional)</label>
              <select className="input-field" {...register('guardia')}>
                <option value="">Sin asociar</option>
                {guardias.map((g) => <option key={g._id} value={g._id}>{new Date(g.fecha).toLocaleDateString('es-PE')} · {g.turno}</option>)}
              </select>
            </div>
            <div><label className="label-field">Horómetro de inicio (h)</label><input type="number" step="0.1" className="input-field" {...register('horometroInicio')} /></div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label-field !mb-0">Ítems de verificación</label>
              <button type="button" className="text-sm text-primary-700 dark:text-primary-300 font-medium flex items-center gap-1" onClick={() => append({ descripcion: '', estado: 'Bueno' })}>
                <Plus size={15} /> Agregar ítem
              </button>
            </div>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-2 items-start border border-gray-100 dark:border-gray-800 rounded-xl p-2.5">
                  <input className="input-field col-span-6" placeholder="Descripción del ítem" {...register(`items.${index}.descripcion`, { required: true })} />
                  <select className="input-field col-span-3" {...register(`items.${index}.estado`)}>
                    <option value="Bueno">Bueno</option>
                    <option value="Malo">Malo</option>
                    <option value="No aplica">No aplica</option>
                  </select>
                  <input className="input-field col-span-2" placeholder="Observación" {...register(`items.${index}.observacion`)} />
                  <button type="button" className="col-span-1 text-gray-400 hover:text-danger flex items-center justify-center" onClick={() => remove(index)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label-field">Resultado</label>
            <select className="input-field" {...register('resultado')}>
              {RESULTADOS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <SignaturePad value={firma} onChange={setFirma} label="Firma del operador" />

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button type="button" className="btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">Registrar</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog abierto={!!eliminarId} onClose={() => setEliminarId(null)} onConfirm={confirmarEliminar} mensaje="¿Deseas eliminar este checklist?" />
    </div>
  );
};

export default ChecklistEquipos;
