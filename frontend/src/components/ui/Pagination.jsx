import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ pagina, totalPaginas, onChange }) => {
  if (totalPaginas <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-5">
      <button
        className="btn-secondary !px-2.5 !py-1.5 disabled:opacity-40"
        disabled={pagina <= 1}
        onClick={() => onChange(pagina - 1)}
      >
        <ChevronLeft size={16} />
      </button>
      <span className="text-sm text-gray-500 dark:text-gray-400">
        Página {pagina} de {totalPaginas}
      </span>
      <button
        className="btn-secondary !px-2.5 !py-1.5 disabled:opacity-40"
        disabled={pagina >= totalPaginas}
        onClick={() => onChange(pagina + 1)}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default Pagination;
