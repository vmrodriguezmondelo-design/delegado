import clsx from 'clsx';

export function Pill({ children, color = 'blue', className = '' }) {
  const colorClasses = {
    blue: 'bg-blue-500/20 border-blue-500/40 text-blue-400',
    red: 'bg-red-500/20 border-red-500/40 text-red-400',
    yellow: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-400',
    green: 'bg-green-500/20 border-green-500/40 text-green-400',
    gray: 'bg-slate-500/20 border-slate-500/40 text-slate-400',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-3 py-1 border rounded-lg',
        'text-xs font-bold uppercase tracking-wider',
        colorClasses[color] || colorClasses.blue,
        className
      )}
    >
      {children}
    </span>
  );
}
