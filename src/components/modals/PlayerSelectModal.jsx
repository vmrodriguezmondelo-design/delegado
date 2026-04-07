import { Modal } from '../common/Modal';

export function PlayerSelectModal({ open, onClose, roster, onSelect, title = '¿Quién ha sido?' }) {
  const called = roster.filter(p => p.isCalled);

  return (
    <Modal open={open} onClose={onClose} title={title} size="md">
      <div className="grid grid-cols-2 gap-3">
        {called.map(player => (
          <button
            key={player.id}
            onClick={() => onSelect(player)}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg p-4 text-center font-bold uppercase text-white transition-colors"
          >
            <div className="text-sm mb-1">{player.dorsal || '?'}</div>
            <div className="text-xs">{player.name}</div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
