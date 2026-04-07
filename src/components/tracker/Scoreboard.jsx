import { Card } from '../common/Card';
import { Pill } from '../common/Pill';
import { CardPanel } from './CardPanel';
import { PeriodChangeModal } from '../modals/PeriodChangeModal';
import { PenaltyModal } from '../modals/PenaltyModal';
import { PERIODS } from '../../utils/constants';
import { ArrowLeftRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Scoreboard({
  match,
  roster,
  onUpdateMatch,
  swapped = false,
  onSwap,
}) {
  if (!match) return null;

  const localScore = swapped ? match.visitorScore : match.localScore;
  const visitorScore = swapped ? match.localScore : match.visitorScore;
  const localTeam = swapped ? match.rivalTeam : match.localTeam;
  const visitorTeam = swapped ? match.localTeam : match.rivalTeam;
  const localFouls = swapped ? match.fouls?.visitor : match.fouls?.local;
  const visitorFouls = swapped ? match.fouls?.local : match.fouls?.visitor;

  // Modal states
  const [periodModal, setPeriodModal] = useState({ open: false, newPeriod: null });
  const [penaltyModal, setPenaltyModal] = useState(false);

  // Apply team colors to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const localColor = match.teamColors?.local || '#2563eb';
    const rivalColor = match.teamColors?.rival || '#dc2626';

    root.style.setProperty('--color-local', localColor);
    root.style.setProperty('--color-rival', rivalColor);

    // Calculate light versions
    const localRgb = hexToRgb(localColor);
    const rivalRgb = hexToRgb(rivalColor);
    if (localRgb) {
      root.style.setProperty('--color-local-light', `rgba(${localRgb.r}, ${localRgb.g}, ${localRgb.b}, 0.2)`);
    }
    if (rivalRgb) {
      root.style.setProperty('--color-rival-light', `rgba(${rivalRgb.r}, ${rivalRgb.g}, ${rivalRgb.b}, 0.2)`);
    }
  }, [match.teamColors]);


  const handlePeriodChange = (newPeriod) => {
    setPeriodModal({ open: true, newPeriod });
  };

  const confirmPeriodChange = (newPeriod) => {
    onUpdateMatch({ period: newPeriod });
    setPeriodModal({ open: false, newPeriod: null });
  };


  return (
    <div className="space-y-4 p-4">
      {/* Top info */}
      <div className="flex justify-between items-center text-sm text-slate-400">
        <span className="font-bold uppercase tracking-wider">
          {match.competition || 'Liga'} {match.round ? `· J${match.round}` : ''}
        </span>
      </div>

      {/* Score grid */}
      <div className="grid grid-cols-3 gap-3 items-center">
        {/* Local */}
        <div className="text-center">
          {/* Shield */}
          <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-b from-blue-600 to-blue-800 rounded-lg flex items-center justify-center text-2xl font-black text-white border-2 border-blue-400 shadow-lg overflow-hidden">
            {match?.teamLogos?.local ? (
              <img src={match.teamLogos.local} alt="Local" className="w-full h-full object-cover" />
            ) : (
              '🏆'
            )}
          </div>
          <div className="font-black text-lg text-blue-500 uppercase tracking-tight mb-2">
            {localTeam}
          </div>
          {/* Saque indicator - prominent in first period */}
          {match?.kickoff?.local && (
            <div className="text-xs font-bold text-yellow-300 mb-2 flex items-center justify-center gap-1 bg-yellow-900/30 rounded px-2 py-1">
              <span>⚽ SAQUE</span>
            </div>
          )}
          {/* Timeouts */}
          <div className="text-xs text-cyan-400 font-bold mb-2">
            ⏱️ {match?.timeouts?.local || 0}/1
          </div>
          <div className="space-y-2">
            {/* Fouls */}
            <div className="flex items-center gap-2 justify-center text-xs">
              <span className="text-slate-500 font-bold">F</span>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-4 h-2 rounded-sm ${
                      i < (localFouls || 0)
                        ? localFouls >= 5
                          ? 'bg-red-500'
                          : localFouls === 4
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                        : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
            {/* Foul warning */}
            {(localFouls === 4 || localFouls === 5) && (
              <div className={`text-xs font-bold uppercase px-2 py-1 rounded text-center ${
                localFouls === 5
                  ? 'bg-red-600/80 text-white'
                  : 'bg-yellow-600/80 text-yellow-100'
              }`}>
                ⚠️ {localFouls} de 5 faltas
              </div>
            )}
          </div>
        </div>

        {/* Score */}
        <Card className="py-3 text-center">
          <div className="text-5xl font-black leading-none mb-2" data-score-local data-score-rival>
            <span className="text-blue-500">{localScore}</span>
            <span className="text-slate-600 text-3xl mx-2">-</span>
            <span className="text-red-500">{visitorScore}</span>
          </div>
          <select
            value={match.period || '1ª Parte'}
            onChange={(e) => handlePeriodChange(e.target.value)}
            className="text-xs font-bold uppercase bg-slate-800 border border-slate-700 text-slate-300 px-2 py-1 rounded-lg w-full mb-2"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Penalty button - visible in Prórroga */}
          {(match?.period === 'Prórroga 1' || match?.period === 'Prórroga 2' || match?.period === 'Penaltys') && (
            <button
              onClick={() => setPenaltyModal(true)}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-bold uppercase px-2 py-2 rounded-lg transition-colors mb-2"
              title="Abrir control de penaltys"
            >
              ⚽ PENALTYS
            </button>
          )}

          {onSwap && (
            <button
              onClick={onSwap}
              className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-bold uppercase px-2 py-1 rounded-lg transition-colors"
              title="Intercambiar perspectiva"
            >
              <ArrowLeftRight size={14} />
              <span>Cambiar vista</span>
            </button>
          )}
        </Card>

        {/* Rival */}
        <div className="text-center">
          {/* Shield */}
          <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-b from-red-600 to-red-800 rounded-lg flex items-center justify-center text-2xl font-black text-white border-2 border-red-400 shadow-lg overflow-hidden">
            {match?.teamLogos?.rival ? (
              <img src={match.teamLogos.rival} alt="Rival" className="w-full h-full object-cover" />
            ) : (
              '🏆'
            )}
          </div>
          <div className="font-black text-lg text-red-500 uppercase tracking-tight mb-2">
            {visitorTeam}
          </div>
          {/* Saque indicator - prominent in first period */}
          {match?.kickoff?.visitor && (
            <div className="text-xs font-bold text-yellow-300 mb-2 flex items-center justify-center gap-1 bg-yellow-900/30 rounded px-2 py-1">
              <span>⚽ SAQUE</span>
            </div>
          )}
          {/* Timeouts */}
          <div className="text-xs text-cyan-400 font-bold mb-2">
            ⏱️ {match?.timeouts?.visitor || 0}/1
          </div>
          <div className="space-y-2">
            {/* Fouls */}
            <div className="flex items-center gap-2 justify-center text-xs">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-4 h-2 rounded-sm ${
                      i < (visitorFouls || 0)
                        ? visitorFouls >= 5
                          ? 'bg-red-500'
                          : visitorFouls === 4
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                        : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-slate-500 font-bold">F</span>
            </div>
            {/* Foul warning */}
            {(visitorFouls === 4 || visitorFouls === 5) && (
              <div className={`text-xs font-bold uppercase px-2 py-1 rounded text-center ${
                visitorFouls === 5
                  ? 'bg-red-600/80 text-white'
                  : 'bg-yellow-600/80 text-yellow-100'
              }`}>
                ⚠️ {visitorFouls} de 5 faltas
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card panel - individual player cards */}
      {match.playerCards && (Object.keys(match.playerCards.local || {}).length > 0 || Object.keys(match.playerCards.rival || {}).length > 0) && (
        <div className="border-t border-slate-700 pt-4">
          <CardPanel match={match} roster={roster} />
        </div>
      )}

      {/* Period Change Modal */}
      <PeriodChangeModal
        open={periodModal.open}
        currentPeriod={match?.period}
        newPeriod={periodModal.newPeriod}
        onClose={() => setPeriodModal({ open: false, newPeriod: null })}
        onConfirm={confirmPeriodChange}
      />

      {/* Penalty Modal */}
      <PenaltyModal
        open={penaltyModal}
        match={match}
        onUpdateMatch={onUpdateMatch}
        onClose={() => setPenaltyModal(false)}
      />
    </div>
  );
}

// Helper function to convert hex to RGB
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}
