import clsx from 'clsx';

export function PlayerDetailStats({ stats, playerName }) {
  if (!stats) return null;

  // Calculate efficiency metrics
  const shotsPerMatch = stats.g > 0 ? stats.g : 0;
  const assistsPerMatch = stats.a > 0 ? stats.a : 0;
  const foulsPerMatch = stats.fc > 0 ? stats.fc : 0;
  const minusPlus = stats.gmp - stats.grp;

  // Determine form
  const getForm = () => {
    if (stats.g > 2 && stats.gmp > stats.grp) return { emoji: '🔥', text: 'En forma', color: 'text-green-400' };
    if (stats.gmp > stats.grp) return { emoji: '📈', text: 'Positivo', color: 'text-green-400' };
    if (minusPlus === 0) return { emoji: '➡️', text: 'Neutral', color: 'text-slate-400' };
    return { emoji: '📉', text: 'Necesita mejorar', color: 'text-yellow-400' };
  };

  const form = getForm();

  return (
    <div className="space-y-3">
      {/* General Stats */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 space-y-2">
        <h4 className="text-xs font-bold uppercase text-slate-400">📊 Resumen General</h4>
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center">
            <div className="text-sm font-bold text-green-400">{stats.g}</div>
            <div className="text-[10px] text-slate-500">Goles</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-blue-400">{stats.a}</div>
            <div className="text-[10px] text-slate-500">Asistencias</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-cyan-400">{stats.gmp}</div>
            <div className="text-[10px] text-slate-500">GMP</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-purple-400">{stats.grp}</div>
            <div className="text-[10px] text-slate-500">GRP</div>
          </div>
        </div>
      </div>

      {/* Fouls & Cards */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 space-y-2">
        <h4 className="text-xs font-bold uppercase text-slate-400">⚠️ Disciplina</h4>
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center">
            <div className="text-sm font-bold text-orange-400">{stats.fc}</div>
            <div className="text-[10px] text-slate-500">Faltas Cometidas</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-yellow-400">{stats.fr}</div>
            <div className="text-[10px] text-slate-500">Faltas Recibidas</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-yellow-600">{stats.ta}</div>
            <div className="text-[10px] text-slate-500">Tarjetas Amarillas</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-red-600">{stats.tr}</div>
            <div className="text-[10px] text-slate-500">Tarjetas Rojas</div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className={clsx(
        'border rounded-lg p-3 text-center',
        form.color === 'text-green-400'
          ? 'bg-green-900/20 border-green-700'
          : form.color === 'text-yellow-400'
          ? 'bg-yellow-900/20 border-yellow-700'
          : 'bg-slate-800/50 border-slate-700'
      )}>
        <div className="text-2xl mb-1">{form.emoji}</div>
        <div className={clsx('text-sm font-bold', form.color)}>{form.text}</div>
        <div className="text-[10px] text-slate-500 mt-1">
          {minusPlus > 0 ? '+' : ''}{minusPlus} diferencial GMP-GRP
        </div>
      </div>

      {/* Balance */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
        <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">⚡ Balance</h4>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Goles a Favor (GMP)</span>
            <span className="text-cyan-400 font-bold">{stats.gmp}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Goles en Contra (GRP)</span>
            <span className="text-purple-400 font-bold">{stats.grp}</span>
          </div>
          <div className="border-t border-slate-700 pt-1 mt-1 flex justify-between">
            <span className="text-slate-300 font-bold">Diferencial</span>
            <span className={clsx(
              'font-bold',
              minusPlus > 0 ? 'text-green-400' : minusPlus < 0 ? 'text-red-400' : 'text-slate-400'
            )}>
              {minusPlus > 0 ? '+' : ''}{minusPlus}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
