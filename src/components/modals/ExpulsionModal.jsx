import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useState } from 'react';
import clsx from 'clsx';

export function ExpulsionModal({ open, onClose, playerName, team, minute, onConfirm }) {
  const [returnMinute, setReturnMinute] = useState('');

  if (!open) return null;

  const handleConfirm = () => {
    if (returnMinute.trim()) {
      onConfirm({
        playerName,
        team,
        expulsionMinute: minute,
        returnMinute: returnMinute.trim(),
      });
      setReturnMinute('');
    }
  };

  const handleSkip = () => {
    onClose();
    setReturnMinute('');
  };

  const teamLabel = team === 'local' ? 'Local' : 'Rival';
  const isLocal = team === 'local';

  return (
    <Modal open={open} onClose={handleSkip} title="Expulsión de Jugador" size="md">
      <div className="space-y-4">
        {/* Expulsion info */}
        <div className={clsx(
          'rounded-lg p-4 border',
          isLocal
            ? 'bg-blue-900/30 border-blue-700'
            : 'bg-red-900/30 border-red-700'
        )}>
          <p className="text-sm font-semibold text-slate-300 mb-2">Jugador expulsado:</p>
          <p className={clsx('text-xl font-black mb-1', isLocal ? 'text-blue-400' : 'text-red-400')}>
            {playerName}
          </p>
          <p className="text-xs text-slate-500">Equipo: {teamLabel} | Min: {minute}</p>
        </div>

        {/* Return minute input */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Minuto de retorno a pista
          </label>
          <input
            type="number"
            inputMode="numeric"
            autoFocus
            value={returnMinute}
            onChange={(e) => setReturnMinute(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && returnMinute.trim() && handleConfirm()}
            placeholder="Ej: 27"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white text-center text-2xl font-black focus:outline-none focus:border-amber-500"
          />
          <p className="text-xs text-slate-500 mt-1">
            📌 Ingresa el minuto exacto cuando el jugador vuelve a jugar
          </p>
        </div>

        {/* Info */}
        <div className="text-xs text-slate-500 bg-slate-900/50 rounded p-3">
          <p className="font-semibold mb-1">💡 Información:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Expulsión: MIN {minute}</li>
            <li>Se guardará el tiempo que estuvo fuera de pista</li>
            <li>Será visible en el panel de tarjetas</li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <Button onClick={handleSkip} variant="secondary" className="flex-1">
            Omitir por ahora
          </Button>
          <Button
            onClick={handleConfirm}
            variant="primary"
            className="flex-1"
            disabled={!returnMinute.trim()}
          >
            Registrar retorno
          </Button>
        </div>
      </div>
    </Modal>
  );
}
