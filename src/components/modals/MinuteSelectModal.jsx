import { Modal } from '../common/Modal';

export function MinuteSelectModal({ open, onClose, onSelect, title = 'Minuto' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="grid grid-cols-5 gap-2">
        {[...Array(21).keys()].map(minute => (
          <button
            key={minute}
            onClick={() => {
              onSelect(minute);
              onClose();
            }}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg p-3 text-center font-bold text-lg text-white transition-colors"
          >
            {minute}
          </button>
        ))}
      </div>
    </Modal>
  );
}
