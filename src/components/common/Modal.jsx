import { X } from 'lucide-react';
import clsx from 'clsx';

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div
      className="fixed inset-0 bg-black/88 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className={clsx(
          'bg-slate-900 rounded-2xl border border-slate-700',
          'w-full max-h-[85vh] flex flex-col',
          'animate-slideUp',
          sizes[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-700 flex-shrink-0">
          <h2 className="text-2xl font-black uppercase tracking-tight text-white">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="bg-slate-700/50 hover:bg-slate-600/50 text-slate-400 rounded-lg p-1.5 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
