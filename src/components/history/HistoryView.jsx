import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { db } from '../../services/firebase';
import { collection, onSnapshot, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { Header } from '../layout/Header';
import { BottomNav } from '../layout/BottomNav';
import { Card } from '../common/Card';
import { Modal } from '../common/Modal';
import { History, ChevronDown, Trophy, Trash2 } from 'lucide-react';

function ResultBadge({ localScore, visitorScore }) {
  const isWin = localScore > visitorScore;
  const isDraw = localScore === visitorScore;
  const label = isWin ? 'V' : isDraw ? 'E' : 'D';
  const color = isWin
    ? 'bg-green-600/20 text-green-400 border-green-600/40'
    : isDraw
      ? 'bg-yellow-600/20 text-yellow-400 border-yellow-600/40'
      : 'bg-red-600/20 text-red-400 border-red-600/40';

  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${color}`}>
      {label}
    </span>
  );
}

function EventIcon({ type }) {
  if (type === 'Gol') return <span className="text-sm">⚽</span>;
  if (type === 'Tarjeta Amarilla') return <span className="text-sm">🟨</span>;
  if (type === 'Tarjeta Roja') return <span className="text-sm">🟥</span>;
  return null;
}

function MatchEvents({ events }) {
  const displayEvents = (events || []).filter(
    (ev) => ev.type === 'Gol' || ev.type === 'Tarjeta Amarilla' || ev.type === 'Tarjeta Roja'
  );

  if (displayEvents.length === 0) {
    return (
      <p className="text-slate-500 text-sm text-center py-2">
        Sin eventos registrados
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {displayEvents.map((ev, i) => (
        <div key={i} className="bg-slate-800/50 rounded-lg overflow-hidden">
          <div className="flex items-center gap-2 text-sm text-slate-300 px-3 py-1.5">
            <EventIcon type={ev.type} />
            <span className="font-medium">{ev.player}</span>
            {ev.assist && (
              <span className="text-slate-500 text-xs">(ast. {ev.assist})</span>
            )}
            <span className="ml-auto text-slate-500 text-xs">
              {ev.minute}' · {ev.team === 'local' ? 'Local' : 'Rival'}
            </span>
          </div>

          {/* Show court composition for goals */}
          {ev.type === 'Gol' && ev.onCourtLocal && ev.onCourtLocal.length > 0 && (
            <div className="px-3 py-2 bg-slate-900/50 border-t border-slate-700 text-xs text-slate-400">
              <div className="font-semibold text-slate-300 mb-1">Pista: </div>
              <div className="flex flex-wrap gap-2">
                {ev.onCourtLocal.map((player, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-600/30 text-blue-300 px-2 py-0.5 rounded text-xs border border-blue-600/50"
                  >
                    {player.dorsal} {player.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function MatchCard({ match, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dateStr = match.date
    ? new Date(match.date).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const handleDelete = async () => {
    try {
      await onDelete(match.id);
      setConfirmDelete(false);
    } catch (error) {
      console.error('Error deleting match:', error);
    }
  };

  return (
    <>
      <Card className="overflow-hidden">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left p-4"
        >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-500">{dateStr}</span>
          <div className="flex items-center gap-2">
            <ResultBadge
              localScore={match.localScore}
              visitorScore={match.visitorScore}
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDelete(true);
              }}
              className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-500 hover:text-red-400"
              title="Borrar partido"
            >
              <Trash2 size={16} />
            </button>
            <ChevronDown
              size={16}
              className={`text-slate-500 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <span className="text-white font-semibold text-sm flex-1 text-right truncate">
            {match.localTeam}
          </span>
          <div className="flex items-center gap-1 bg-slate-800 rounded-lg px-3 py-1 min-w-[60px] justify-center">
            <span className="text-white font-bold text-lg">{match.localScore}</span>
            <span className="text-slate-500 font-bold">-</span>
            <span className="text-white font-bold text-lg">{match.visitorScore}</span>
          </div>
          <span className="text-white font-semibold text-sm flex-1 text-left truncate">
            {match.rivalTeam}
          </span>
        </div>

        {(match.competition || match.round) && (
          <div className="flex items-center justify-center gap-2 mt-2">
            {match.competition && (
              <span className="text-xs text-slate-500">{match.competition}</span>
            )}
            {match.competition && match.round && (
              <span className="text-slate-600">·</span>
            )}
            {match.round && (
              <span className="text-xs text-slate-500">{match.round}</span>
            )}
          </div>
        )}
      </button>

        {expanded && (
          <div className="border-t border-slate-700 p-4">
            <MatchEvents events={match.events} />
          </div>
        )}
      </Card>

      {/* Delete confirmation modal */}
      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="⚠️ Borrar Partido"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-300 text-center">
            ¿Estás seguro de que quieres borrar este partido?
          </p>
          <p className="text-sm text-slate-400 text-center">
            {match.localTeam} {match.localScore} - {match.visitorScore} {match.rivalTeam}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setConfirmDelete(false)}
              className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold text-sm transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-sm transition-colors"
            >
              Borrar
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function HistoryView() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const ref = collection(db, 'users', user.uid, 'archive');
    const q = query(ref, orderBy('archivedAt', 'desc'));

    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMatches(data);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const handleDeleteMatch = async (matchId) => {
    if (!user) return;
    try {
      const matchRef = doc(db, 'users', user.uid, 'archive', matchId);
      await deleteDoc(matchRef);
    } catch (error) {
      console.error('Error deleting match:', error);
      throw error;
    }
  };

  return (
    <div className="pb-24 min-h-screen bg-slate-950">
      <Header title="HISTORIAL" />

      <div className="p-4 max-w-2xl mx-auto space-y-3">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <History size={48} strokeWidth={1.5} className="mb-4 text-slate-600" />
            <p className="text-lg font-medium">Sin partidos archivados</p>
            <p className="text-sm mt-1">
              Los partidos finalizados aparecerán aquí
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-2">
              <Trophy size={16} className="text-amber-500" />
              <span className="text-sm text-slate-400 font-medium">
                {matches.length} partido{matches.length !== 1 ? 's' : ''} archivado{matches.length !== 1 ? 's' : ''}
              </span>
            </div>
            {matches.map((m) => (
              <MatchCard key={m.id} match={m} onDelete={handleDeleteMatch} />
            ))}
          </>
        )}
      </div>

      <BottomNav active="history" />
    </div>
  );
}
