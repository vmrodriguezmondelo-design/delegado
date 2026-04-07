import { Undo2 } from 'lucide-react';
import { Card } from '../common/Card';
import clsx from 'clsx';

const ACTIONS = [
  { emoji: '⚽', label: 'Gol', color: 'bg-green-600 hover:bg-green-700' },
  { emoji: '🛑', label: 'Falta', color: 'bg-blue-600 hover:bg-blue-700' },
  { emoji: '🟨', label: 'Amarilla', color: 'bg-yellow-600 hover:bg-yellow-700' },
  { emoji: '🟥', label: 'Roja', color: 'bg-red-700 hover:bg-red-800' },
  { emoji: '⚠️', label: 'T.Banquillo', color: 'bg-orange-700 hover:bg-orange-800' },
];

function ActionButton({ emoji, label, color, onClick, onUndo }) {
  return (
    <div className="flex gap-1 mb-2">
      <button
        onClick={onClick}
        className={clsx(
          'flex-1 font-black text-sm uppercase tracking-wider rounded-l-lg',
          'text-white py-3 px-3 transition-colors active:scale-95',
          color
        )}
      >
        {emoji} {label}
      </button>
      <button
        onClick={onUndo}
        title="Deshacer"
        className="bg-slate-700/50 hover:bg-slate-600/50 text-slate-400 rounded-r-lg px-3 transition-colors active:scale-95"
      >
        <Undo2 size={14} />
      </button>
    </div>
  );
}

export function ActionPanel({
  team,
  teamLabel,
  teamColor,
  onAction,
  onUndo,
  onSaque,
  onPJ,
  onTimeout,
  match,
}) {
  const saque = team === 'local' ? match?.kickoff?.local : match?.kickoff?.visitor;
  const pj = team === 'local' ? match?.pj?.local : match?.pj?.visitor;
  const timeouts = team === 'local' ? match?.timeouts?.local || 0 : match?.timeouts?.visitor || 0;

  return (
    <Card className="p-3">
      <div className={`text-sm font-bold uppercase mb-3 tracking-wider ${teamColor}`}>
        {teamLabel}
      </div>

      {ACTIONS.map((action) => (
        <ActionButton
          key={action.label}
          {...action}
          onClick={() => onAction(action.label.toLowerCase())}
          onUndo={() => onUndo(action.label.toLowerCase())}
        />
      ))}

      {/* Saque y PJ */}
      <div className="flex gap-2 mt-3">
        <button
          onClick={onSaque}
          className={clsx(
            'flex-1 font-bold text-xs uppercase py-2 rounded-lg transition-colors',
            saque
              ? 'bg-blue-600 text-white'
              : 'bg-slate-700/50 hover:bg-slate-600/50 text-slate-400'
          )}
        >
          SAQUE
        </button>
        <button
          onClick={onPJ}
          className={clsx(
            'flex-1 font-bold text-xs uppercase py-2 rounded-lg transition-colors',
            pj
              ? 'bg-purple-600 text-white'
              : 'bg-slate-700/50 hover:bg-slate-600/50 text-slate-400'
          )}
        >
          PJ
        </button>
      </div>

      {/* Timeout button */}
      {onTimeout && (
        <button
          onClick={onTimeout}
          className={clsx(
            'w-full font-bold text-xs uppercase py-2 rounded-lg transition-colors mt-2',
            timeouts < 1
              ? 'bg-cyan-600 hover:bg-cyan-700 text-white'
              : 'bg-slate-700/50 cursor-not-allowed text-slate-500'
          )}
          disabled={timeouts >= 1}
          title={timeouts >= 1 ? 'Tiempo muerto ya usado' : 'Usar un tiempo muerto'}
        >
          ⏱️ T.MUERTO ({timeouts}/1)
        </button>
      )}
    </Card>
  );
}
