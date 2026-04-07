import { Modal } from '../common/Modal';
import { AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';

export function FoulLimitModal({ open, onClose, team, fouls }) {
  const isWarning = fouls === 4;
  const isSevere = fouls === 5;

  if (!open || (!isWarning && !isSevere)) return null;

  const teamName = team === 'local' ? 'LOCAL' : 'RIVAL';
  const title = isSevere
    ? `¡⚠️ LÍMITE CRÍTICO! ${fouls} FALTAS`
    : `⚠️ Atención: ${fouls} FALTAS`;

  const message = isSevere
    ? `El equipo ${teamName} ha alcanzado el LÍMITE MÁXIMO de faltas (5). El próximo equipo que cometa falta perderá una posesión o será expulsado según reglas.`
    : `El equipo ${teamName} está a 1 falta de alcanzar el LÍMITE CRÍTICO (5 faltas). Cuidado con las sanciones.`;

  const bgColor = isSevere
    ? 'bg-red-900/30 border-red-700'
    : 'bg-yellow-900/30 border-yellow-700';

  const textColor = isSevere ? 'text-red-300' : 'text-yellow-300';

  return (
    <Modal open={open} onClose={onClose} title={title} size="md">
      <div className={`${bgColor} border rounded-lg p-4 space-y-4`}>
        <div className="flex items-start gap-3">
          <AlertCircle size={24} className={isSevere ? 'text-red-500' : 'text-yellow-500'} />
          <p className={`text-sm ${textColor}`}>
            {message}
          </p>
        </div>

        <div className={`text-center text-3xl font-black py-2 ${isSevere ? 'text-red-500' : 'text-yellow-500'}`}>
          {fouls}/5 FALTAS
        </div>

        <Button
          onClick={onClose}
          variant={isSevere ? 'danger' : 'primary'}
          className="w-full"
        >
          Entendido
        </Button>
      </div>
    </Modal>
  );
}
