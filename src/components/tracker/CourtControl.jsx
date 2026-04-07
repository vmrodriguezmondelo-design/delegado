import { Card } from '../common/Card';
import { COURT_PLAYERS } from '../../utils/constants';
import clsx from 'clsx';
import { LogOut, LogIn } from 'lucide-react';

export function CourtControl({ roster, onToggleOnCourt, stats = {}, playerCards = {}, events = [] }) {
  const called = roster.filter((p) => p.isCalled);
  const onCourt = called.filter((p) => p.onCourt).sort((a, b) => (a.dorsal || 0) - (b.dorsal || 0));
  const bench = called.filter((p) => !p.onCourt).sort((a, b) => (a.dorsal || 0) - (b.dorsal || 0));
  const onCourtCount = onCourt.length;

  // Helper to check if player is expelled
  const isExpelled = (playerName) => {
    const cards = playerCards[playerName];
    return cards && cards.red > 0;
  };

  // Helper to check for double yellow (2 tarjetas amarillas)
  const hasDoubleYellow = (playerName) => {
    const cards = playerCards[playerName];
    return cards && cards.yellow >= 2;
  };

  // Helper to count fouls for a player (se cuenta pero no muestra aviso visual)
  const countPlayerFouls = (playerName) => {
    return events.filter((e) => e.type === 'Falta' && e.player === playerName).length;
  };


  if (called.length === 0) {
    return (
      <Card className="p-4 mx-4 mb-4">
        <div className="text-sm text-slate-400">
          Sin jugadores convocados. Ve a Plantilla.
        </div>
      </Card>
    );
  }

  const getStatBadges = (playerName) => {
    const s = stats[playerName];
    if (!s || (s.g === 0 && s.a === 0 && s.ta === 0 && s.tr === 0)) return null;

    const hasDoubleYellow = s.ta >= 2;

    return (
      <div className="flex items-center gap-1 mt-1">
        {s.g > 0 && (
          <span className="bg-green-600/80 text-white px-1.5 py-0.5 rounded text-xs font-bold">
            ⚽ {s.g}
          </span>
        )}
        {s.a > 0 && (
          <span className="bg-blue-600/80 text-white px-1.5 py-0.5 rounded text-xs font-bold">
            🎯 {s.a}
          </span>
        )}
        {s.ta > 0 && (
          <span className={clsx(
            'px-1.5 py-0.5 rounded text-xs font-bold text-white',
            hasDoubleYellow ? 'bg-red-600/80' : 'bg-yellow-600/80'
          )}>
            {hasDoubleYellow ? '🟥' : '🟨'} {s.ta}
          </span>
        )}
        {s.tr > 0 && (
          <span className="bg-red-700/80 text-white px-1.5 py-0.5 rounded text-xs font-bold">
            🟥 {s.tr}
          </span>
        )}
      </div>
    );
  };

  const PlayerRow = ({ player, isOnCourt }) => {
    const expelled = isExpelled(player.name);
    const doubleYellow = hasDoubleYellow(player.name);
    // Se cuenta internamente pero no se muestra aviso visual
    countPlayerFouls(player.name);

    return (
      <div
        key={player.id}
        className={clsx(
          'flex items-start justify-between p-3 rounded-lg border transition-colors relative',
          expelled
            ? 'bg-red-900/20 border-red-700/30'
            : doubleYellow
            ? 'bg-yellow-900/20 border-yellow-700/30 ring-1 ring-yellow-600'
            : isOnCourt
            ? 'bg-blue-600/20 border-blue-600/30 hover:bg-blue-600/30'
            : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'
        )}
      >
        {/* Alert badges */}
        <div className="absolute -top-2 -right-2 flex gap-1">
          {doubleYellow && (
            <div className="bg-yellow-500 text-yellow-900 px-2 py-0.5 rounded-full text-[10px] font-black">
              ⚠️ ROJA
            </div>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={clsx(
              'text-lg font-bold w-8 h-8 rounded-full flex items-center justify-center',
              expelled
                ? 'bg-red-600 text-white'
                : doubleYellow
                ? 'bg-yellow-600 text-white'
                : isOnCourt
                ? 'bg-green-600 text-white'
                : 'bg-slate-700 text-slate-400'
            )}>
              {expelled ? '🔴' : doubleYellow ? '⚠️' : isOnCourt ? '✓' : '○'}
            </span>
            <div>
              <p className={clsx('font-bold text-sm', expelled ? 'text-red-300' : doubleYellow ? 'text-yellow-300' : 'text-white')}>
                {player.dorsal} {player.name}
              </p>
              {player.position && (
                <p className="text-xs text-slate-400">{player.position}</p>
              )}
              {expelled && (
                <p className="text-xs text-red-400 font-semibold mt-0.5">
                  🔴 EXPULSADO
                </p>
              )}
              {doubleYellow && !expelled && (
                <p className="text-xs text-yellow-400 font-semibold mt-0.5">
                  🟨🟨 PRÓXIMO A ROJA
                </p>
              )}
            </div>
          </div>
          {getStatBadges(player.name)}
        </div>
        <button
          onClick={() => onToggleOnCourt(player.id, !isOnCourt)}
          disabled={expelled || (!isOnCourt && onCourtCount >= 5)}
          className={clsx(
            'ml-2 p-2 rounded-lg transition-colors flex-shrink-0',
            expelled
              ? 'bg-slate-600/30 text-slate-500 cursor-not-allowed opacity-50'
              : !isOnCourt && onCourtCount >= 5
              ? 'bg-slate-600/30 text-slate-500 cursor-not-allowed opacity-50'
              : isOnCourt
              ? 'bg-red-600/30 text-red-400 hover:bg-red-600/50'
              : 'bg-green-600/30 text-green-400 hover:bg-green-600/50'
          )}
          title={expelled ? 'Jugador expulsado' : !isOnCourt && onCourtCount >= 5 ? 'Máximo 5 en pista' : isOnCourt ? 'Sacar' : 'Entrar'}
        >
          {isOnCourt ? (
            <LogOut size={16} />
          ) : (
            <LogIn size={16} />
          )}
        </button>
      </div>
    );
  };

  return (
    <Card className="p-4 mx-4 mb-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold uppercase text-sm tracking-wider text-white">
          Control Pista
        </h3>
        <span
          className={clsx(
            'text-sm font-bold px-3 py-1 rounded-full',
            onCourtCount === COURT_PLAYERS
              ? 'bg-green-500/30 text-green-400 border border-green-500/50'
              : 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/50'
          )}
        >
          {onCourtCount}/{COURT_PLAYERS}
        </span>
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-2 gap-3">
        {/* EN PISTA */}
        <div>
          <h4 className="text-xs font-bold uppercase text-green-400 mb-2 px-2">
            ✓ En Pista ({onCourtCount})
          </h4>
          <div className="space-y-2">
            {onCourt.length > 0 ? (
              onCourt.map((player) => (
                <PlayerRow key={player.id} player={player} isOnCourt={true} />
              ))
            ) : (
              <p className="text-xs text-slate-500 px-2 py-2">Sin jugadores</p>
            )}
          </div>
        </div>

        {/* BANCO */}
        <div>
          <h4 className="text-xs font-bold uppercase text-slate-400 mb-2 px-2">
            ○ Banco ({bench.length})
          </h4>
          <div className="space-y-2">
            {bench.length > 0 ? (
              bench.map((player) => (
                <PlayerRow key={player.id} player={player} isOnCourt={false} />
              ))
            ) : (
              <p className="text-xs text-slate-500 px-2 py-2">Sin jugadores</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
