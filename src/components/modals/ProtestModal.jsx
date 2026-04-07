import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function ProtestModal({ open, onClose, onSelect, playerName }) {
  const handleSelect = (hasProtest) => {
    // Only call onSelect, don't close the modal
    // TrackerView will handle the step transition
    onSelect(hasProtest);
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title="Tarjeta Amarilla" size="sm">
      <div className="space-y-4">
        <p className="text-slate-300 text-sm text-center">
          ¿Hay protesta de {playerName || 'jugador'}?
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => handleSelect(false)}
            variant="secondary"
            className="w-full"
          >
            ✓ Sin protesta
          </Button>
          <Button
            onClick={() => handleSelect(true)}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold"
          >
            ⚠️ Con protesta
          </Button>
        </div>
      </div>
    </Modal>
  );
}
