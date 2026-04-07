import { Modal } from '../common/Modal';
import { Clock } from 'lucide-react';
import { Button } from '../common/Button';
import { useState, useEffect } from 'react';

export function TimeoutModal({ open, onClose, onConfirm, team, maxTimeouts = 1, usedTimeouts = 0 }) {
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    if (!open) {
      setTimeLeft(60);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [open]);

  if (!open) return null;

  const teamName = team === 'local' ? 'LOCAL' : 'RIVAL';
  const canUseTimeout = usedTimeouts < maxTimeouts;
  const progressPercent = (timeLeft / 60) * 100;

  const handleConfirm = () => {
    if (onConfirm && canUseTimeout) {
      onConfirm();
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="⏱️ TIEMPO MUERTO" size="md">
      <div className="space-y-4">
        {/* Team info */}
        <div className="text-center">
          <p className="text-sm text-slate-400 mb-2">Equipo</p>
          <p className="text-2xl font-black text-white uppercase mb-2">{teamName}</p>
          <p className="text-xs text-slate-500">
            Tiempos usados: {usedTimeouts}/{maxTimeouts}
          </p>
        </div>

        {canUseTimeout ? (
          <>
            {/* Timer display */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
              <Clock className="mx-auto mb-3 text-blue-400" size={32} />
              <div className="text-5xl font-black text-blue-400 mb-2">
                {String(timeLeft).padStart(2, '0')}s
              </div>
              <div className="text-xs text-slate-400 font-bold uppercase mb-4">
                Duración del timeout
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-900/30 border border-blue-700/40 rounded-lg p-3">
              <p className="text-xs text-blue-300 text-center font-semibold">
                El timeout se registrará cuando presiones Confirmar
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={onClose}
                variant="secondary"
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirm}
                variant="primary"
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Confirmar
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Max timeouts reached */}
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-center">
              <p className="text-red-300 text-sm font-bold">
                ¡Límite de tiempos muertos alcanzado!
              </p>
              <p className="text-xs text-red-400 mt-1">
                Ya se han usado los {maxTimeouts} tiempos disponibles en este período.
              </p>
            </div>

            <Button
              onClick={onClose}
              variant="secondary"
              className="w-full"
            >
              Aceptar
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
}
