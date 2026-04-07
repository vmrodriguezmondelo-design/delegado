import { Card } from '../common/Card';
import clsx from 'clsx';

export function CardPanel({ match, roster }) {
  if (!match || !match.playerCards) return null;

  const localCards = match.playerCards?.local || {};
  const rivalCards = match.playerCards?.rival || {};

  // Get on-court status for local players
  const getPlayerStatus = (playerName) => {
    const player = roster.find(p => p.name === playerName);
    return player?.onCourt ? 'on-court' : 'bench';
  };

  const renderPlayerCard = (playerName, cards, isLocal = true) => {
    if (!cards || (cards.yellow === 0 && cards.red === 0)) return null;

    const status = isLocal ? getPlayerStatus(playerName) : 'rival';
    const isOnCourt = status === 'on-court';

    // Get player dorsal
    const player = roster.find(p => p.name === playerName);
    const dorsal = player?.dorsal || '—';

    // Check expulsion status
    const isExpelled = cards.red > 0;
    const returnMinute = cards.redMinuteIn;
    const expulsionMinute = cards.redMinuteOut;

    return (
      <div
        key={playerName}
        className={clsx(
          'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm border',
          isExpelled
            ? 'bg-red-900/20 border-red-700/50'
            : isOnCourt
            ? 'bg-blue-600/20 border-blue-600/40'
            : 'bg-slate-800/50 border-slate-700'
        )}
      >
        <div className="flex items-center gap-2 flex-1">
          <span className={clsx('font-bold text-xs w-6 text-center', isExpelled ? 'text-red-400' : isOnCourt ? 'text-blue-400' : 'text-slate-500')}>
            #{dorsal}
          </span>
          <div className="flex flex-col">
            <span className={clsx('font-semibold text-sm', isExpelled ? 'text-red-300' : isOnCourt ? 'text-blue-300' : 'text-slate-400')}>
              {playerName}
            </span>
            {isExpelled && expulsionMinute && (
              <span className="text-xs text-red-400 font-semibold">
                🔴 MIN {expulsionMinute}
              </span>
            )}
            {isExpelled && returnMinute && (
              <span className="text-xs text-amber-400 font-semibold">
                🔄 Retornó MIN {returnMinute}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {cards.yellow > 0 && (
            <span className="bg-yellow-600 text-yellow-900 px-2 py-0.5 rounded text-xs font-bold">
              🟨{cards.yellow}
            </span>
          )}
          {cards.red > 0 && (
            <span className="bg-red-600 text-red-900 px-2 py-0.5 rounded text-xs font-bold">
              🟥{cards.red}
            </span>
          )}
        </div>
      </div>
    );
  };


  const hasLocalCards = Object.keys(localCards).length > 0;
  const hasRivalCards = Object.keys(rivalCards).length > 0;

  if (!hasLocalCards && !hasRivalCards) return null;

  return (
    <div className="space-y-3">
      {/* Local team cards */}
      {hasLocalCards && (
        <div>
          <h4 className="text-xs font-bold uppercase text-blue-400 mb-2 px-3">
            📋 Local
          </h4>
          <div className="space-y-1.5">
            {Object.entries(localCards).map(([playerName, cards]) =>
              renderPlayerCard(playerName, cards, true)
            )}
          </div>
        </div>
      )}

      {/* Rival team cards */}
      {hasRivalCards && (
        <div>
          <h4 className="text-xs font-bold uppercase text-red-400 mb-2 px-3">
            📋 Rival
          </h4>
          <div className="space-y-1.5">
            {Object.entries(rivalCards).map(([playerName, cards]) =>
              renderPlayerCard(playerName, cards, false)
            )}
          </div>
        </div>
      )}
    </div>
  );
}
