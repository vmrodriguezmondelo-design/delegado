import { Modal } from '../common/Modal';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../common/Button';

export function DoubleYellowModal({ open, onClose, playerName, team }) {
  if (!open) return null;

  const teamName = team === 'local' ? 'LOCAL' : 'RIVAL';

  return (
    <Modal open={open} onClose={onClose} title="⚠️ DOBLE AMARILLA" size="md">
      <div className="bg-yellow-900/40 border-2 border-yellow-600/60 rounded-lg p-4 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={28} className="text-yellow-500 flex-shrink-0 mt-1" />
          <div>
            <p className="text-yellow-300 font-bold text-sm">
              {playerName} ({teamName})
            </p>
            <p className="text-yellow-200 text-sm mt-1">
              ¡HA RECIBIDO SU SEGUNDA TARJETA AMARILLA!
            </p>
            <p className="text-yellow-300 text-xs mt-2 font-semibold">
              🟥 Se le asignará automáticamente TARJETA ROJA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-yellow-600/20 p-3 rounded border border-yellow-600/40">
          <span className="text-2xl">🟨🟨→🟥</span>
          <span className="text-xs text-yellow-300">Doble amarilla = Expulsión</span>
        </div>

        <Button
          onClick={onClose}
          variant="primary"
          className="w-full bg-yellow-600 hover:bg-yellow-700"
        >
          Entendido
        </Button>
      </div>
    </Modal>
  );
}
