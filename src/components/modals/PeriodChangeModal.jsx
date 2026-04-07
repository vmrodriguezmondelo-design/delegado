import { Modal } from '../common/Modal';
import { AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { PERIODS } from '../../utils/constants';

export function PeriodChangeModal({ open, onClose, onConfirm, currentPeriod, newPeriod }) {
  if (!open) return null;

  const handleConfirm = () => {
    onConfirm(newPeriod);
    onClose();
  };

  const getPeriodLabel = (period) => {
    if (period === '1ª Parte') return '1ª Parte';
    if (period === '2ª Parte') return '2ª Parte';
    if (period === 'Prórroga 1') return 'Prórroga (1)';
    if (period === 'Prórroga 2') return 'Prórroga (2)';
    if (period === 'Penaltys') return 'Penaltys';
    return period;
  };

  return (
    <Modal open={open} onClose={onClose} title="⚠️ CAMBIO DE PERÍODO" size="md">
      <div className="space-y-4">
        <div className="bg-blue-900/40 border-2 border-blue-600/60 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle size={24} className="text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <p className="text-blue-300 font-bold text-sm">
              ¿Cambiar de período?
            </p>
            <p className="text-blue-200 text-sm mt-2">
              Periodo actual: <span className="font-bold">{getPeriodLabel(currentPeriod)}</span>
            </p>
            <p className="text-blue-200 text-sm">
              Nuevo período: <span className="font-bold">{getPeriodLabel(newPeriod)}</span>
            </p>
            <p className="text-blue-300 text-xs mt-3 font-semibold">
              ✓ Los datos del partido se mantienen
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleConfirm}
            variant="primary"
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            Confirmar
          </Button>
          <Button
            onClick={onClose}
            variant="secondary"
            className="flex-1"
          >
            Cancelar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
