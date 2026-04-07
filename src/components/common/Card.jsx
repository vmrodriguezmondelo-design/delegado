import clsx from 'clsx';

export function Card({ children, className = '' }) {
  return (
    <div
      className={clsx(
        'bg-slate-900 border border-slate-700 rounded-2xl',
        'dark:bg-slate-900 dark:border-slate-700',
        'light:bg-white light:border-slate-200',
        className
      )}
    >
      {children}
    </div>
  );
}
