import { Modal } from '../common/Modal';

export function GoalTypeModal({ open, onClose, onSelect }) {
  const goalTypes = [
    { id: 'normal', label: '⚽ Normal', desc: 'Gol de juego' },
    { id: '10m', label: '🎯 10 Metros', desc: 'Lanzamiento de 10m' },
    { id: 'penalty', label: '⚡ Penalty', desc: 'Lanzamiento de penalty' },
  ];

  const handleSelect = (type) => {
    onSelect(type);
    // NO cerrar el modal - dejar que el flujo continue
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title="Tipo de Gol" size="sm">
      <div className="grid grid-cols-1 gap-3">
        {goalTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => handleSelect(type.id)}
            className="border border-slate-700 rounded-lg p-4 text-left hover:bg-slate-800 transition-colors"
          >
            <div className="font-bold text-white text-sm">{type.label}</div>
            <div className="text-xs text-slate-400 mt-1">{type.desc}</div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
