import { useRef, useEffect, useState } from 'react';
import { Eraser } from 'lucide-react';

/**
 * Panel de firma digital sobre <canvas>. Expone la firma como dataURL (PNG base64)
 * a través de onChange, lista para guardarse directamente en un campo String del
 * backend (p.ej. ChecklistEquipo.firmaOperador, PermisoTrabajo.firmaSupervisor).
 */
const SignaturePad = ({ value, onChange, label = 'Firma' }) => {
  const canvasRef = useRef(null);
  const dibujando = useRef(false);
  const [vacio, setVacio] = useState(!value);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0A1A4D';

    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = value;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const posicion = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const punto = e.touches ? e.touches[0] : e;
    return { x: punto.clientX - rect.left, y: punto.clientY - rect.top };
  };

  const iniciar = (e) => {
    e.preventDefault();
    dibujando.current = true;
    const { x, y } = posicion(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const trazar = (e) => {
    if (!dibujando.current) return;
    e.preventDefault();
    const { x, y } = posicion(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
    setVacio(false);
  };

  const terminar = () => {
    if (!dibujando.current) return;
    dibujando.current = false;
    onChange?.(canvasRef.current.toDataURL('image/png'));
  };

  const limpiar = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setVacio(true);
    onChange?.('');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="label-field !mb-0">{label}</label>
        <button type="button" onClick={limpiar} className="text-xs text-gray-400 hover:text-danger flex items-center gap-1">
          <Eraser size={13} /> Limpiar
        </button>
      </div>
      <div className="relative border border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={400}
          height={140}
          className="w-full h-[140px] touch-none cursor-crosshair"
          onMouseDown={iniciar}
          onMouseMove={trazar}
          onMouseUp={terminar}
          onMouseLeave={terminar}
          onTouchStart={iniciar}
          onTouchMove={trazar}
          onTouchEnd={terminar}
        />
        {vacio && (
          <p className="absolute inset-0 flex items-center justify-center text-xs text-gray-300 dark:text-gray-600 pointer-events-none">
            Firme aquí con el mouse o el dedo
          </p>
        )}
      </div>
    </div>
  );
};

export default SignaturePad;
