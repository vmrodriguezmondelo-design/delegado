import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { db } from '../../services/firebase';
import { doc, onSnapshot, updateDoc, setDoc } from 'firebase/firestore';
import { Header } from '../layout/Header';
import { BottomNav } from '../layout/BottomNav';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { Plus, Edit2, Trash2, CheckCircle, Circle, Users } from 'lucide-react';

const POSITIONS = ['Portero', 'Cierre', 'Ala izq.', 'Ala der.', 'Pívot'];

const emptyPlayer = { name: '', dorsal: '', position: POSITIONS[0] };

export function RosterManager() {
  const { user } = useAuth();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [form, setForm] = useState(emptyPlayer);
  const [formError, setFormError] = useState('');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Firestore document reference
  const getDocRef = () => doc(db, 'users', user.uid, 'roster', 'players');

  // Real-time listener
  useEffect(() => {
    if (!user) return;

    const unsub = onSnapshot(getDocRef(), (snap) => {
      if (snap.exists()) {
        setPlayers(snap.data().players || []);
      } else {
        setPlayers([]);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  // Persist players array to Firestore
  const savePlayers = async (updated) => {
    const ref = getDocRef();
    await setDoc(ref, { players: updated }, { merge: true });
  };

  // --- Modal handlers ---

  const openAddModal = () => {
    setEditingPlayer(null);
    setForm(emptyPlayer);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (player) => {
    setEditingPlayer(player);
    setForm({ name: player.name, dorsal: String(player.dorsal), position: player.position });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPlayer(null);
    setForm(emptyPlayer);
    setFormError('');
  };

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormError('');
  };

  const handleSave = async () => {
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setFormError('El nombre es obligatorio.');
      return;
    }

    const dorsalNum = Number(form.dorsal);
    if (!form.dorsal || isNaN(dorsalNum) || dorsalNum < 0 || dorsalNum > 99) {
      setFormError('El dorsal debe ser un número entre 0 y 99.');
      return;
    }

    // Check duplicate dorsal (excluding current player if editing)
    const duplicate = players.find(
      (p) => p.dorsal === dorsalNum && (!editingPlayer || p.id !== editingPlayer.id)
    );
    if (duplicate) {
      setFormError(`El dorsal ${dorsalNum} ya está asignado a ${duplicate.name}.`);
      return;
    }

    let updated;
    if (editingPlayer) {
      updated = players.map((p) =>
        p.id === editingPlayer.id
          ? { ...p, name: trimmedName, dorsal: dorsalNum, position: form.position }
          : p
      );
    } else {
      const newPlayer = {
        id: crypto.randomUUID(),
        name: trimmedName,
        dorsal: dorsalNum,
        position: form.position,
        isCalled: false,
        onCourt: false,
      };
      updated = [...players, newPlayer];
    }

    await savePlayers(updated);
    closeModal();
  };

  // --- Delete ---

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const updated = players.filter((p) => p.id !== deleteTarget.id);
    await savePlayers(updated);
    setDeleteTarget(null);
  };

  // --- Toggle convocado ---

  const toggleCalled = async (playerId) => {
    const updated = players.map((p) =>
      p.id === playerId ? { ...p, isCalled: !p.isCalled, onCourt: !p.isCalled ? p.onCourt : false } : p
    );
    await savePlayers(updated);
  };

  // --- Derived ---

  const calledCount = players.filter((p) => p.isCalled).length;
  const sortedPlayers = [...players].sort((a, b) => a.dorsal - b.dorsal);

  // --- Render ---

  if (!user) {
    return (
      <div className="pb-24 min-h-screen bg-slate-950">
        <Header title="PLANTILLA" />
        <div className="p-4 text-center text-slate-400">
          <p>Inicia sesión para gestionar tu plantilla.</p>
        </div>
        <BottomNav active="roster" />
      </div>
    );
  }

  return (
    <div className="pb-24 min-h-screen bg-slate-950">
      <Header title="PLANTILLA" />

      <div className="p-4 space-y-4">
        {/* Summary bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300">
            <Users size={18} />
            <span className="text-sm font-medium">
              {players.length} jugador{players.length !== 1 ? 'es' : ''}
              {calledCount > 0 && (
                <span className="text-green-400 ml-2">
                  ({calledCount} convocado{calledCount !== 1 ? 's' : ''})
                </span>
              )}
            </span>
          </div>
          <Button onClick={openAddModal} size="sm" className="flex items-center gap-1.5">
            <Plus size={16} />
            Añadir
          </Button>
        </div>

        {/* Player list */}
        {loading ? (
          <div className="text-center text-slate-500 py-12">Cargando plantilla...</div>
        ) : sortedPlayers.length === 0 ? (
          <Card className="p-8 text-center">
            <Users size={48} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 text-lg font-semibold">Sin jugadores</p>
            <p className="text-slate-500 text-sm mt-1">
              Pulsa &quot;Añadir&quot; para registrar tu primer jugador.
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {sortedPlayers.map((player) => (
              <Card key={player.id} className="flex items-center gap-3 p-3">
                {/* Convocado toggle */}
                <button
                  onClick={() => toggleCalled(player.id)}
                  className="flex-shrink-0 transition-colors"
                  title={player.isCalled ? 'Quitar de convocatoria' : 'Convocar'}
                >
                  {player.isCalled ? (
                    <CheckCircle size={24} className="text-green-400" />
                  ) : (
                    <Circle size={24} className="text-slate-600" />
                  )}
                </button>

                {/* Dorsal */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center">
                  <span className="text-white font-black text-lg leading-none">
                    {player.dorsal}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate">{player.name}</p>
                  <p className="text-slate-400 text-xs">{player.position}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => openEditModal(player)}
                    className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
                    title="Editar"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(player)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingPlayer ? 'Editar jugador' : 'Nuevo jugador'}
      >
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Nombre</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              placeholder="Nombre del jugador"
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              autoFocus
            />
          </div>

          {/* Dorsal */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Dorsal</label>
            <input
              type="number"
              min="0"
              max="99"
              value={form.dorsal}
              onChange={(e) => handleFormChange('dorsal', e.target.value)}
              placeholder="0-99"
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Position */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Posición</label>
            <select
              value={form.position}
              onChange={(e) => handleFormChange('position', e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              {POSITIONS.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>

          {/* Error */}
          {formError && (
            <p className="text-red-400 text-sm font-medium">{formError}</p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={closeModal} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSave} className="flex-1">
              {editingPlayer ? 'Guardar' : 'Añadir'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar jugador"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-300">
            ¿Eliminar a <span className="text-white font-semibold">{deleteTarget?.name}</span> (dorsal {deleteTarget?.dorsal}) de la plantilla?
          </p>
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)} className="flex-1">
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmDelete} className="flex-1">
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>

      <BottomNav active="roster" />
    </div>
  );
}
