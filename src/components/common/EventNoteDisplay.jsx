import { Edit2, Trash2, X } from 'lucide-react';
import clsx from 'clsx';

export function EventNoteDisplay({ note, onEdit, onDelete, compact = false }) {
  if (!note) return null;

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate?.() || new Date(timestamp);
    return date.toLocaleDateString('es-ES', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const truncate = (text, maxLength) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  if (compact) {
    return (
      <div className="flex items-start gap-2 bg-amber-900/20 border border-amber-700/30 rounded p-2 text-xs">
        <span className="text-lg mt-0.5">💬</span>
        <div className="flex-1 min-w-0">
          <p className="text-amber-300 font-semibold truncate">
            {truncate(note.text, 60)}
          </p>
          <p className="text-slate-400 text-[10px]">
            {note.author || 'Anónimo'} · {formatDate(note.createdAt)}
          </p>
        </div>
        <button
          onClick={onEdit}
          className="text-slate-400 hover:text-amber-400 transition-colors flex-shrink-0"
          title="Editar nota"
        >
          <Edit2 size={12} />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-amber-900/20 border border-amber-700/30 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sm font-semibold text-amber-300 flex items-center gap-2">
            <span>💬 Nota</span>
          </p>
          <p className="text-xs text-slate-500">
            {note.author || 'Anónimo'} · {formatDate(note.createdAt)}
          </p>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onEdit}
            className="p-1.5 hover:bg-amber-700/30 rounded transition-colors text-amber-400"
            title="Editar nota"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 hover:bg-red-700/30 rounded transition-colors text-red-400"
            title="Eliminar nota"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <p className="text-sm text-slate-300 whitespace-pre-wrap break-words">
        {note.text}
      </p>
    </div>
  );
}
