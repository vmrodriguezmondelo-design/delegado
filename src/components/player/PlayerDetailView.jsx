import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { db } from '../../services/firebase';
import { doc, onSnapshot, collection, getDocs } from 'firebase/firestore';
import { Header } from '../layout/Header';
import { BottomNav } from '../layout/BottomNav';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { PlayerHeatmap } from './PlayerHeatmap';
import { PlayerDetailStats } from './PlayerDetailStats';
import { ChevronLeft } from 'lucide-react';
import { calcStats } from '../../utils/stats';

export function PlayerDetailView() {
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [events, setEvents] = useState([]);
  const [roster, setRoster] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  // Get player from URL or state
  const playerName = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('player')
    : null;

  useEffect(() => {
    if (!user) return;

    // Load match
    const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
    const unsubscribeMatch = onSnapshot(matchRef, (snap) => {
      if (snap.exists()) setMatch(snap.data());
    });

    // Load events
    const eventsRef = collection(db, 'users', user.uid, 'matches', 'current', 'events');
    const unsubscribeEvents = onSnapshot(eventsRef, (snap) => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setEvents(docs);
    });

    // Load roster
    const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');
    const unsubscribeRoster = onSnapshot(rosterRef, (snap) => {
      if (snap.exists()) setRoster(snap.data().players || []);
    });

    return () => {
      unsubscribeMatch();
      unsubscribeEvents();
      unsubscribeRoster();
    };
  }, [user]);

  // Get player names
  const playerNames = useMemo(() => roster.map(p => p.name).filter(Boolean), [roster]);

  // Calculate stats
  const stats = useMemo(() => calcStats(events, playerNames), [events, playerNames]);

  // Get selected player stats
  const currentPlayer = playerName || selectedPlayer;
  const playerStats = currentPlayer ? stats[currentPlayer] : null;

  if (!currentPlayer) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <Header />
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          <h1 className="text-white font-bold text-lg">📋 Historial de Jugadores</h1>

          {playerNames.length === 0 ? (
            <Card className="p-4">
              <p className="text-slate-500 text-center">Sin jugadores en la plantilla</p>
            </Card>
          ) : (
            playerNames.map((name) => {
              const s = stats[name];
              return (
                <button
                  key={name}
                  onClick={() => setSelectedPlayer(name)}
                  className="w-full text-left bg-slate-800 border border-slate-700 rounded-lg p-4 hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">{name}</p>
                      <p className="text-xs text-slate-500">
                        {s.g}G · {s.a}A · {s.fc}FC · {s.fr}FR · {s.gmp}GMP · {s.grp}GRP
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-bold ${s.gmp > s.grp ? 'text-green-400' : s.gmp < s.grp ? 'text-red-400' : 'text-slate-400'}`}>
                        {s.gmp - s.grp > 0 ? '+' : ''}{s.gmp - s.grp}
                      </div>
                      <div className="text-[10px] text-slate-500">Diferencial</div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
        <BottomNav active="jugadores" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Header />

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-20 space-y-4">
        {/* Back button */}
        <button
          onClick={() => setSelectedPlayer(null)}
          className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
        >
          <ChevronLeft size={18} />
          <span className="text-sm font-bold">Volver</span>
        </button>

        {/* Player header */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          <h1 className="text-white font-black text-2xl">{currentPlayer}</h1>
          <p className="text-slate-500 text-sm">Estadísticas detalladas del partido</p>
        </div>

        {playerStats && (
          <>
            {/* Heatmap */}
            <Card className="p-4">
              <PlayerHeatmap byZone={playerStats.byZone} />
            </Card>

            {/* Detailed Stats */}
            <Card className="p-4">
              <PlayerDetailStats stats={playerStats} playerName={currentPlayer} />
            </Card>

            {/* Events for this player */}
            <Card className="p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase text-slate-400">📝 Eventos del Partido</h3>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {events
                  .filter(ev => ev.player === currentPlayer || ev.assist === currentPlayer || ev.receivedBy === currentPlayer)
                  .reverse()
                  .map((ev, i) => (
                    <div key={i} className="text-xs p-2 bg-slate-900 rounded border border-slate-800">
                      <span className="font-bold text-slate-300">MIN {ev.minute}</span>
                      {' '}
                      <span className="text-slate-400">
                        {ev.type === 'Gol' && '⚽ Gol'}
                        {ev.type === 'Falta' && '⚠️ Falta'}
                        {ev.type === 'Tarjeta Amarilla' && '🟨 T. Amarilla'}
                        {ev.type === 'Tarjeta Roja' && '🟥 T. Roja'}
                        {ev.type === 'Tarjeta Banquillo' && '📋 T. Banquillo'}
                      </span>
                      {ev.zone && <span className="text-slate-600 ml-2">(Zona {ev.zone})</span>}
                    </div>
                  ))}
              </div>
            </Card>
          </>
        )}
      </div>

      <BottomNav active="jugadores" />
    </div>
  );
}
