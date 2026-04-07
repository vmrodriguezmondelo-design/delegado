import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useState, useEffect } from 'react';
import { Trash2, Edit2 } from 'lucide-react';

export function EventNoteModal({ open, onClose, eventNote, onSave, onDelete }) {
  const [noteText, setNoteText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const maxChars = 500;

  useEffect(() => {
    if (open) {
      setIsEditing(!eventNote); // Edit mode if note exists, add mode if not
      setNoteText(eventNote?.text || '');
    }
  }, [open, eventNote]);

  const handleSave = () => {
    const trimmed = noteText.trim();
    if (trimmed) {
      onSave(trimmed);
      setNoteText('');
      onClose();
    }
  };

  const handleDelete = () => {
    if (window.confirm('¿Eliminar nota?')) {
      onDelete();
      setNoteText('');
      onClose();
    }
  };

  const handleCancel = () => {
    setNoteText('');
    setIsEditing(false);
    onClose();
  };

  if (!open) return null;

  const title = isEditing ? 'Editar Nota' : 'Nueva Nota';
  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate?.() || new Date(timestamp);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal open={open} onClose={handleCancel} title={title} size="lg">
      <div className="space-y-4">
        {/* Existing note info */}
        {eventNote && (
          <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-3">
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <div>
                <p className="font-semibold text-slate-300">Creado por:</p>
                <p>{eventNote.author || 'Desconocido'}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-300">Fecha:</p>
                <p>{formatDate(eventNote.createdAt)}</p>
              </div>
              {eventNote.updatedAt && eventNote.updatedAt !== eventNote.createdAt && (
                <div className="col-span-2">
                  <p className="font-semibold text-slate-300">Última edición:</p>
                  <p>{formatDate(eventNote.updatedAt)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Note textarea */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Comentario
          </label>
          <textarea
            autoFocus
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            maxLength={maxChars}
            placeholder="Ingresa tu comentario sobre este evento..."
            className="w-full h-32 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500 resize-none"
          />
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-slate-500">
              {noteText.length} / {maxChars} caracteres
            </p>
            {noteText.length > maxChars * 0.9 && (
              <p className="text-xs text-amber-500 font-semibold">
                ⚠️ Límite próximo
              </p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <Button onClick={handleCancel} variant="secondary" className="flex-1">
            Cancelar
          </Button>
          {eventNote && (
            <Button
              onClick={handleDelete}
              variant="danger"
              className="px-4"
              title="Eliminar nota"
            >
              <Trash2 size={16} />
            </Button>
          )}
          <Button
            onClick={handleSave}
            variant="primary"
            className="flex-1"
            disabled={!noteText.trim()}
          >
            {isEditing ? 'Actualizar' : 'Guardar'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
