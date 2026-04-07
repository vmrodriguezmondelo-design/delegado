import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useState } from 'react';
import clsx from 'clsx';

export function CourtZoneSelector({ open, onClose, onSelect, eventType, playerName, minute }) {
  const [selectedZone, setSelectedZone] = useState(null);

  if (!open) return null;

  const handleConfirm = () => {
    if (selectedZone) {
      onSelect(selectedZone);
      setSelectedZone(null);
    }
  };

  const handleSkip = () => {
    onClose();
    setSelectedZone(null);
  };

  // Zone labels for display (6 zones: 3x2 grid)
  const zoneLabels = {
    1: 'DEFENSA IZQ',
    2: 'DEFENSA CENTRO',
    3: 'DEFENSA DER',
    4: 'ATAQUE IZQ',
    5: 'ATAQUE CENTRO',
    6: 'ATAQUE DER'
  };

  // Court SVG with overlay zones
  const CourtView = () => (
    <div className="relative w-full rounded-lg overflow-hidden bg-amber-700">
      {/* Court SVG - Professional futsal court */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 420 760"
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        <rect width="420" height="760" fill="#dfaf7a" />

        <path d="M 120 0 a 90 90 0 0 1 180 0 Z" fill="#db2728" />
        <path d="M 120 760 a 90 90 0 0 0 180 0 Z" fill="#db2728" />

        <rect x="175" y="0" width="70" height="10" fill="#2563eb" stroke="#ffffff" strokeWidth="3" />
        <rect x="175" y="750" width="70" height="10" fill="#eab308" stroke="#ffffff" strokeWidth="3" />

        <g stroke="#ffffff" strokeWidth="3" fill="none">
          <rect x="0" y="0" width="420" height="760" />

          <line x1="0" y1="380" x2="420" y2="380" />

          <circle cx="210" cy="380" r="60" />

          <path d="M 120 0 a 90 90 0 0 1 180 0 Z" />
          <path d="M 120 760 a 90 90 0 0 0 180 0 Z" />

          <path d="M 0 20 a 20 20 0 0 0 20 -20" />
          <path d="M 400 0 a 20 20 0 0 0 20 20" />
          <path d="M 0 740 a 20 20 0 0 1 20 20" />
          <path d="M 400 760 a 20 20 0 0 1 20 -20" />
        </g>

        <g fill="#ffffff">
          <circle cx="210" cy="380" r="4" />
          <circle cx="210" cy="90" r="4" />
          <circle cx="210" cy="670" r="4" />
          <circle cx="210" cy="150" r="4" />
          <circle cx="210" cy="610" r="4" />
        </g>
      </svg>

      {/* Interactive overlay grid (3x2 = 6 zones) */}
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-0" style={{ pointerEvents: 'none' }}>
        {[1, 2, 3, 4, 5, 6].map((zone) => (
          <button
            key={zone}
            onClick={() => setSelectedZone(zone)}
            style={{ pointerEvents: 'auto' }}
            className={clsx(
              'relative transition-all duration-200 hover:bg-white/15 cursor-pointer',
              'flex items-center justify-center text-white font-bold',
              selectedZone === zone && 'bg-green-400/50 border-2 border-green-300 shadow-lg shadow-green-400'
            )}
            title={zoneLabels[zone]}
          >
            {selectedZone === zone && (
              <div className="text-2xl font-black text-green-200">{zone}</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Modal open={open} onClose={handleSkip} title="Seleccionar Zona" size="lg">
      <div className="space-y-4">
        {/* Event info */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
          <p className="text-xs font-bold text-slate-400 uppercase">Evento</p>
          <p className="text-sm text-white">
            {eventType} - {playerName} (MIN {minute})
          </p>
        </div>

        {/* Court with zones */}
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">
            Haz click en la zona donde ocurrió el evento
          </p>
          <CourtView />
        </div>

        {/* Selected zone info */}
        {selectedZone && (
          <div className="bg-green-900/30 border border-green-700 rounded-lg p-3">
            <p className="text-sm font-semibold text-green-300">
              ✓ Zona seleccionada: <span className="font-black">{zoneLabels[selectedZone]} ({selectedZone})</span>
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <Button onClick={handleSkip} variant="secondary" className="flex-1">
            Omitir zona
          </Button>
          <Button
            onClick={handleConfirm}
            variant="primary"
            className="flex-1"
            disabled={!selectedZone}
          >
            Confirmar zona
          </Button>
        </div>

        {/* Zone reference */}
        <div className="text-[10px] text-slate-500 bg-slate-900/50 rounded p-2 grid grid-cols-3 gap-1">
          {Object.entries(zoneLabels).map(([num, label]) => (
            <div key={num} className="text-center">
              <span className="font-bold text-slate-400">{num}:</span> {label}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
