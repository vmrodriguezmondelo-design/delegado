import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Plus } from 'lucide-react';
import { useState } from 'react';

export function PenaltyModal({ open, onClose, match, onUpdateMatch }) {
  const [localShots, setLocalShots] = useState(match?.penaltyShots?.local || [false, false, false, false, false]);
  const [rivalShots, setRivalShots] = useState(match?.penaltyShots?.rival || [false, false, false, false, false]);

  if (!open) return null;

  const handleShot = (team, index) => {
    if (team === 'local') {
      const newShots = [...localShots];
      newShots[index] = newShots[index] === false ? 'goal' : newShots[index] === 'goal' ? 'miss' : false;
      setLocalShots(newShots);
    } else {
      const newShots = [...rivalShots];
      newShots[index] = newShots[index] === false ? 'goal' : newShots[index] === 'goal' ? 'miss' : false;
      setRivalShots(newShots);
    }
  };

  const addMorePenalties = () => {
    setLocalShots([...localShots, false]);
    setRivalShots([...rivalShots, false]);
  };

  const countGoals = (shots) => shots.filter(s => s === 'goal').length;
  const countExecuted = (shots) => shots.filter(s => s !== false).length;

  const localGoals = countGoals(localShots);
  const rivalGoals = countGoals(rivalShots);
  const localExecuted = countExecuted(localShots);
  const rivalExecuted = countExecuted(rivalShots);

  const isDeathSudden = localExecuted >= 5 && rivalExecuted >= 5 && localGoals === rivalGoals;

  const handleSave = () => {
    onUpdateMatch({
      penaltyShots: { local: localShots, rival: rivalShots },
      penaltyGoals: { local: localGoals, rival: rivalGoals },
      penalties: { local: localExecuted, rival: rivalExecuted },
    });
    onClose();
  };

  const PenaltyShotGroup = ({ shots, onShot, startIdx, endIdx }) => (
    <div className="flex gap-2">
      {shots.slice(startIdx, endIdx).map((shot, i) => {
        const idx = startIdx + i;
        return (
          <button
            key={idx}
            onClick={() => onShot(idx)}
            className={`w-12 h-12 rounded-lg font-bold text-lg transition-all ${
              shot === false
                ? `bg-slate-700 text-slate-400 hover:bg-slate-600`
                : shot === 'goal'
                ? `bg-green-600 text-white shadow-lg scale-105`
                : `bg-red-600 text-white shadow-lg`
            }`}
            title={`Penalti ${idx + 1}: ${shot === false ? 'No ejecutado' : shot === 'goal' ? 'Gol' : 'Fallo'}`}
          >
            {shot === false ? '-' : shot === 'goal' ? '⚽' : '❌'}
          </button>
        );
      })}
    </div>
  );

  const PenaltyRow = ({ team, shots, onShot, teamColor, teamName }) => {
    const totalShots = shots.length;
    const groups = [];
    for (let i = 0; i < totalShots; i += 5) {
      groups.push({ start: i, end: Math.min(i + 5, totalShots) });
    }

    return (
      <div className={`bg-${teamColor}-900/20 border border-${teamColor}-700/50 rounded-lg p-5`}>
        <h3 className={`font-bold text-${teamColor}-300 uppercase text-sm mb-4`}>
          {teamName}
        </h3>

        {/* Visual penalty indicators */}
        <div className="space-y-4">
          {/* Penalty shots grid - multiple rows if needed */}
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase mb-3">
              Penaltys
            </div>
            <div className="space-y-2">
              {groups.map((group, idx) => (
                <PenaltyShotGroup
                  key={idx}
                  shots={shots}
                  onShot={onShot}
                  startIdx={group.start}
                  endIdx={group.end}
                />
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Click: gris → gol → fallo → no ejecutado
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700">
            <div className="text-center">
              <div className="text-2xl font-black text-green-400">{countGoals(shots)}</div>
              <div className="text-xs text-slate-400 uppercase">Goles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-slate-300">{countExecuted(shots)}</div>
              <div className="text-xs text-slate-400 uppercase">Ejecutados</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const localWins = localGoals > rivalGoals;
  const rivalWins = rivalGoals > localGoals;

  return (
    <Modal open={open} onClose={onClose} title="⚽ CONTROL DE PENALTYS" size="lg">
      <div className="space-y-6">
        {/* Local Team */}
        <PenaltyRow
          team="local"
          shots={localShots}
          onShot={(idx) => handleShot('local', idx)}
          teamColor="blue"
          teamName={match?.localTeam || 'LOCAL'}
        />

        {/* Result Display */}
        {(localExecuted > 0 || rivalExecuted > 0) && (
          <div className="bg-slate-800/50 border-2 border-slate-700 rounded-lg p-4">
            <div className="text-center space-y-3">
              <div className="text-4xl font-black">
                <span className="text-green-400">{localGoals}</span>
                <span className="text-slate-500 mx-3">-</span>
                <span className="text-red-400">{rivalGoals}</span>
              </div>
              {localWins && (
                <p className="text-sm text-green-400 font-bold">
                  ✓ {match?.localTeam || 'LOCAL'} gana la tanda
                </p>
              )}
              {rivalWins && (
                <p className="text-sm text-red-400 font-bold">
                  ✓ {match?.rivalTeam || 'RIVAL'} gana la tanda
                </p>
              )}
              {isDeathSudden && (
                <p className="text-sm text-yellow-400 font-bold animate-pulse">
                  ⚠️ Muerte Súbita - Continúa la tanda
                </p>
              )}
            </div>
          </div>
        )}

        {/* Rival Team */}
        <PenaltyRow
          team="rival"
          shots={rivalShots}
          onShot={(idx) => handleShot('rival', idx)}
          teamColor="red"
          teamName={match?.rivalTeam || 'RIVAL'}
        />

        {/* Add more penalties button - visible in death sudden */}
        {isDeathSudden && (
          <button
            onClick={addMorePenalties}
            className="w-full flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 rounded-lg transition-colors"
          >
            <Plus size={18} />
            Añadir más penaltys
          </button>
        )}

        {/* Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            variant="primary"
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            Guardar
          </Button>
          <Button
            onClick={onClose}
            variant="secondary"
            className="flex-1"
          >
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
