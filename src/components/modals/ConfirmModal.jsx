import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function ConfirmModal({ open, onClose, onConfirm, title = 'Confirmar', message = '', danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="text-center">
        <p className="text-slate-400 mb-6">{message}</p>
        <div className="flex gap-3">
          <Button
            onClick={onClose}
            variant="secondary"
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            variant={danger ? 'danger' : 'primary'}
            className="flex-1"
          >
            {danger ? 'Eliminar' : 'Confirmar'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
