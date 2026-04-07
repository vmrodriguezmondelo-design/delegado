import { Home, Users, History, BarChart2, FileText, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

const NAV_ITEMS = [
  { id: 'tracker', Icon: Home, label: 'Partido', path: '/tracker' },
  { id: 'roster', Icon: Users, label: 'Plantilla', path: '/roster' },
  { id: 'jugadores', Icon: User, label: 'Jugadores', path: '/jugadores' },
  { id: 'history', Icon: History, label: 'Historial', path: '/history' },
  { id: 'dashboard', Icon: BarChart2, label: 'Stats', path: '/dashboard' },
  { id: 'report', Icon: FileText, label: 'Acta', path: '/report' },
];

export function BottomNav({ active }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 border-t border-slate-700 backdrop-blur-md z-50 flex">
      {NAV_ITEMS.map(({ id, Icon, label, path }) => {
        const isActive = active === id;
        return (
          <Link
            key={id}
            to={path}
            className={clsx(
              'flex-1 flex flex-col items-center gap-1 py-3 px-2 transition-colors',
              isActive ? 'text-blue-500' : 'text-slate-500 hover:text-slate-400'
            )}
          >
            <Icon size={20} />
            <span className="text-xs font-bold uppercase tracking-wider text-center">
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
