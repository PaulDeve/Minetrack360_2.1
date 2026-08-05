import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

const ConfirmDialog = ({ abierto, onClose, onConfirm, titulo = 'Confirmar eliminación', mensaje }) => (
  <Modal abierto={abierto} onClose={onClose} titulo={titulo} size="sm">
    <div className="flex gap-4">
      <div className="w-10 h-10 rounded-full bg-danger-light dark:bg-red-950 flex items-center justify-center flex-shrink-0">
        <AlertTriangle className="text-danger" size={20} />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        {mensaje || 'Esta acción no se puede deshacer. ¿Deseas continuar?'}
      </p>
    </div>
    <div className="flex justify-end gap-3 mt-6">
      <button className="btn-secondary" onClick={onClose}>Cancelar</button>
      <button className="btn-danger" onClick={onConfirm}>Eliminar</button>
    </div>
  </Modal>
);

export default ConfirmDialog;
