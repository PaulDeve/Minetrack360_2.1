import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Search, Pencil, Trash2, User, Award, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { personalService } from '../api/services';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import Pagination from '../components/ui/Pagination';
import { useAuth } from '../context/AuthContext';

const AREAS = ['Seguridad', 'Voladura', 'Sostenimiento', 'Explotacion', 'Acarreo', 'Mantenimiento', 'Operaciones'];
const TURNOS = ['Dia', 'Noche', 'Rotativo'];
const ESTADOS = ['Activo', 'Inactivo', 'Vacaciones', 'Descanso Medico'];

const Personal = () => {
  const { usuario } = useAuth();
  const puedeGestionar = ['Administrador', 'Jefe de Operaciones'].includes(usuario?.rol);

  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtroArea, setFiltroArea] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [eliminarId, setEliminarId] = useState(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm();
  const { fields, append, remove } = useFieldArray({ control, name: 'certificaciones' });

  // Devuelve true si el trabajador tiene alguna certificación vencida o por vencer
  // dentro de los próximos 30 días (usado para resaltar la fila en la tabla).
  const tieneCertificacionPorVencer = (p) => {
    if (!p.certificaciones?.length) return false;
    const en30Dias = new Date();
    en30Dias.setDate(en30Dias.getDate() + 30);
    return p.certificaciones.some((c) => new Date(c.fechaVencimiento) <= en30Dias);
  };

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await personalService.listar({
        page: pagina,
        limit: 8,
        q: busqueda || undefined,
        area: filtroArea || undefined,
      });
      setLista(data.data);
      setTotalPaginas(data.pagination.pages);
    } catch {
      toast.error('Error al cargar el personal');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, [pagina, busqueda, filtroArea]);

  const abrirCrear = () => { setEditando(null); reset({ certificaciones: [] }); setModalAbierto(true); };
  const abrirEditar = (item) => {
    setEditando(item);
    reset({
      ...item,
      certificaciones: (item.certificaciones || []).map((c) => ({
        ...c,
        fechaEmision: c.fechaEmision ? c.fechaEmision.slice(0, 10) : '',
        fechaVencimiento: c.fechaVencimiento ? c.fechaVencimiento.slice(0, 10) : '',
      })),
    });
    setModalAbierto(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editando) {
        await personalService.actualizar(editando._id, formData);
        toast.success('Trabajador actualizado');
      } else {
        await personalService.crear(formData);
        toast.success('Trabajador registrado');
      }
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar');
    }
  };

  const confirmarEliminar = async () => {
    try {
      await personalService.eliminar(eliminarId);
      toast.success('Trabajador eliminado');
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
            <input
              className="input-field pl-10"
              placeholder="Buscar por nombre o código..."
              value={busqueda}
              onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }}
            />
          </div>
          <select className="input-field max-w-[180px]" value={filtroArea} onChange={(e) => { setPagina(1); setFiltroArea(e.target.value); }}>
            <option value="">Todas las áreas</option>
            {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        {puedeGestionar && (
          <button className="btn-primary flex items-center gap-2" onClick={abrirCrear}>
            <Plus size={18} /> Nuevo Trabajador
          </button>
        )}
      </div>

      <div className="card !p-0 overflow-x-auto">
        {cargando ? (
          <Loader />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="px-5 py-3 font-medium">Trabajador</th>
                <th className="px-5 py-3 font-medium">Código</th>
                <th className="px-5 py-3 font-medium">Área</th>
                <th className="px-5 py-3 font-medium">Cargo</th>
                <th className="px-5 py-3 font-medium">Turno</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-700 dark:text-primary-300">
                        <User size={15} />
                      </div>
                      <span className="font-medium text-gray-800 dark:text-gray-100">{p.nombre} {p.apellido}</span>
                      {tieneCertificacionPorVencer(p) && (
                        <span title="Tiene certificaciones vencidas o por vencer en 30 días">
                          <AlertTriangle size={14} className="text-warning-dark" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{p.codigo}</td>
                  <td className="px-5 py-3 text-gray-500">{p.area}</td>
                  <td className="px-5 py-3 text-gray-500">{p.cargo}</td>
                  <td className="px-5 py-3 text-gray-500">{p.turno}</td>
                  <td className="px-5 py-3"><Badge texto={p.estado} /></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500" onClick={() => abrirEditar(p)}>
                        <Pencil size={15} />
                      </button>
                      {usuario?.rol === 'Administrador' && (
                        <button className="p-2 rounded-lg hover:bg-danger-light dark:hover:bg-red-950 text-danger" onClick={() => setEliminarId(p._id)}>
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No se encontraron trabajadores.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />

      <Modal abierto={modalAbierto} onClose={() => setModalAbierto(false)} titulo={editando ? 'Editar Trabajador' : 'Nuevo Trabajador'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label-field">Código</label><input className="input-field" {...register('codigo', { required: true })} />{errors.codigo && <p className="text-danger text-xs mt-1">Requerido</p>}</div>
          <div><label className="label-field">Estado</label>
            <select className="input-field" {...register('estado')}>
              {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div><label className="label-field">Nombre</label><input className="input-field" {...register('nombre', { required: true })} /></div>
          <div><label className="label-field">Apellido</label><input className="input-field" {...register('apellido', { required: true })} /></div>
          <div><label className="label-field">Área</label>
            <select className="input-field" {...register('area', { required: true })}>
              {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div><label className="label-field">Cargo</label><input className="input-field" {...register('cargo', { required: true })} /></div>
          <div><label className="label-field">Turno</label>
            <select className="input-field" {...register('turno', { required: true })}>
              {TURNOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="label-field">Teléfono</label><input className="input-field" {...register('telefono')} /></div>
          <div className="sm:col-span-2"><label className="label-field">Correo</label><input type="email" className="input-field" {...register('correo')} /></div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <label className="label-field !mb-0 flex items-center gap-1.5"><Award size={14} /> Certificaciones y capacitaciones</label>
              <button type="button" className="text-sm text-primary-700 dark:text-primary-300 font-medium flex items-center gap-1" onClick={() => append({ nombre: '', entidadEmisora: '', fechaEmision: '', fechaVencimiento: '' })}>
                <Plus size={15} /> Agregar
              </button>
            </div>
            {fields.length === 0 && <p className="text-xs text-gray-400">Sin certificaciones registradas.</p>}
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-2 items-start border border-gray-100 dark:border-gray-800 rounded-xl p-2.5">
                  <input className="input-field col-span-4" placeholder="Ej: Examen Médico Ocupacional" {...register(`certificaciones.${index}.nombre`, { required: true })} />
                  <input className="input-field col-span-3" placeholder="Entidad emisora" {...register(`certificaciones.${index}.entidadEmisora`)} />
                  <input type="date" className="input-field col-span-2" title="Fecha de emisión" {...register(`certificaciones.${index}.fechaEmision`)} />
                  <input type="date" className="input-field col-span-2" title="Fecha de vencimiento" {...register(`certificaciones.${index}.fechaVencimiento`, { required: true })} />
                  <button type="button" className="col-span-1 text-gray-400 hover:text-danger flex items-center justify-center" onClick={() => remove(index)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">{editando ? 'Guardar cambios' : 'Registrar'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        abierto={!!eliminarId}
        onClose={() => setEliminarId(null)}
        onConfirm={confirmarEliminar}
        mensaje="¿Deseas eliminar este trabajador? Esta acción no se puede deshacer."
      />
    </div>
  );
};

export default Personal;
