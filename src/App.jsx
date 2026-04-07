import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './hooks/useAuth';
import { db, generateShareableReportUrl } from './services/firebase';
import { doc, onSnapshot, updateDoc, setDoc, getDoc, getDocs, deleteDoc, serverTimestamp, collection, addDoc, runTransaction, increment, query, orderBy, limit as firestoreLimit, deleteField } from 'firebase/firestore';

import { LoginPage } from './components/auth/LoginPage';
import { TrackerView } from './components/tracker/TrackerView';
import { RosterManager } from './components/roster/RosterManager';
import { HistoryView } from './components/history/HistoryView';
import { Dashboard } from './components/dashboard/Dashboard';
import { MatchReport } from './components/report/MatchReport';
import { PlayerDetailView } from './components/player/PlayerDetailView';
import { ShareMatchModal } from './components/modals/ShareMatchModal';

function AppContent() {
  const { user, loading } = useAuth();
  const [match, setMatch] = useState(null);
  const [roster, setRoster] = useState([]);
  const [events, setEvents] = useState([]);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const reportRef = useRef(null);

  // Setup match on mount (single match per user)
  useEffect(() => {
    if (!user) return;

    const matchRef = doc(db, 'users', user.uid, 'matches', 'current');

    const unsubscribe = onSnapshot(matchRef, (snap) => {
      if (snap.exists()) {
        setMatch(snap.data());
      } else {
        // Create default match
        setDoc(matchRef, {
          localTeam: 'SALA 10',
          rivalTeam: 'RIVAL',
          localScore: 0,
          visitorScore: 0,
          period: '1ª Parte',
          fouls: { local: 0, visitor: 0 },
          yellowCards: { local: 0, rival: 0 },
          redCards: { local: 0, rival: 0 },
          playerCards: { local: {}, rival: {} },
          timeouts: { local: 0, visitor: 0 },
          kickoff: { local: false, visitor: false },
          pj: { local: false, visitor: false },
          competition: '',
          round: '',
          date: new Date().toISOString(),
          createdAt: serverTimestamp(),
        });
      }
    });

    return unsubscribe;
  }, [user]);

  // Seed roster with test data if empty
  useEffect(() => {
    if (!user) return;

    const seedRoster = async () => {
      const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');
      const snap = await getDoc(rosterRef);

      if (!snap.exists() || !snap.data().players || snap.data().players.length === 0) {
        console.log('[SEED] No roster found — seeding test players...');
        const testPlayers = [
          { id: crypto.randomUUID(), name: 'CARLOS LÓPEZ', dorsal: 1, position: 'Portero', isCalled: true, onCourt: true },
          { id: crypto.randomUUID(), name: 'MIGUEL TORRES', dorsal: 3, position: 'Cierre', isCalled: true, onCourt: true },
          { id: crypto.randomUUID(), name: 'PABLO GARCÍA', dorsal: 7, position: 'Ala izq.', isCalled: true, onCourt: true },
          { id: crypto.randomUUID(), name: 'DAVID MARTÍN', dorsal: 10, position: 'Ala der.', isCalled: true, onCourt: true },
          { id: crypto.randomUUID(), name: 'ANTONIO RUIZ', dorsal: 9, position: 'Pívot', isCalled: true, onCourt: true },
          { id: crypto.randomUUID(), name: 'JAVIER SÁNCHEZ', dorsal: 2, position: 'Cierre', isCalled: true, onCourt: false },
          { id: crypto.randomUUID(), name: 'LUCAS FERNÁNDEZ', dorsal: 5, position: 'Ala der.', isCalled: true, onCourt: false },
          { id: crypto.randomUUID(), name: 'SERGIO DÍAZ', dorsal: 8, position: 'Ala izq.', isCalled: false, onCourt: false },
          { id: crypto.randomUUID(), name: 'ANDRÉS MORENO', dorsal: 11, position: 'Pívot', isCalled: false, onCourt: false },
          { id: crypto.randomUUID(), name: 'RAÚL JIMÉNEZ', dorsal: 13, position: 'Portero', isCalled: false, onCourt: false },
        ];
        await setDoc(rosterRef, { players: testPlayers });
        console.log('[SEED] Roster seeded with', testPlayers.length, 'players.');
      } else {
        console.log('[SEED] Roster already exists with', snap.data().players.length, 'players — skipping seed.');
      }
    };

    seedRoster();
  }, [user]);

  // Load roster
  useEffect(() => {
    if (!user) return;

    const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');

    const unsubscribe = onSnapshot(rosterRef, (snap) => {
      if (snap.exists()) {
        const players = snap.data().players || [];
        setRoster(players);
      } else {
        setRoster([]);
      }
    });

    return unsubscribe;
  }, [user]);

  // Listen to events subcollection
  useEffect(() => {
    if (!user) return;

    const eventsRef = collection(db, 'users', user.uid, 'matches', 'current', 'events');
    const q = query(eventsRef, orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setEvents(list);
    });

    return unsubscribe;
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-center">
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  // Action handlers
  const handleUpdateMatch = (updates) => {
    if (!user || !match) return;
    const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
    updateDoc(matchRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  };

  const handleAction = async (eventData) => {
    console.log('handleAction called with:', eventData);
    if (!user || !match) {
      console.log('Missing user or match');
      return;
    }

    try {
      const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
      const eventsRef = collection(db, 'users', user.uid, 'matches', 'current', 'events');

      // Capture court composition at moment of event
      const onCourtLocal = roster
        .filter(p => p.onCourt && p.isCalled)
        .map(p => ({ name: p.name, dorsal: p.dorsal }));

      // Save event
      console.log('Saving event to Firebase:', { type: eventData.type, team: eventData.team, player: eventData.player, detail: eventData.detail });
      await addDoc(eventsRef, {
        type: eventData.type,
        team: eventData.team,
        player: eventData.player || 'N/A',
        minute: String(eventData.minute),
        period: match.period,
        detail: eventData.detail || '',
        assist: eventData.assist || '',
        receivedBy: eventData.receivedBy || '',
        zone: eventData.zone || '',  // Court zone (1-9)
        onCourtLocal: onCourtLocal,
        timestamp: serverTimestamp(),
      });
      console.log('Event saved to Firebase');

      // Auto-remove expelled player from court (local team only)
      if (eventData.type === 'Tarjeta Roja' && eventData.team === 'local') {
        const expelledPlayer = roster.find((p) => p.name === eventData.player && p.onCourt);
        if (expelledPlayer) {
          handleToggleOnCourt(expelledPlayer.id, false);
        }
      }

      // Update match counters
      const updates = {};
      const isLocal = eventData.team === 'local';

      if (eventData.type === 'Gol') {
        updates[isLocal ? 'localScore' : 'visitorScore'] = increment(1);
      }
      if (eventData.type === 'Falta') {
        updates[`fouls.${isLocal ? 'local' : 'visitor'}`] = increment(1);
      }
      if (eventData.type === 'Tarjeta Amarilla') {
        // Track card per player
        const cardKey = `playerCards.${isLocal ? 'local' : 'rival'}.${eventData.player}`;
        const currentCards = match?.playerCards?.[isLocal ? 'local' : 'rival']?.[eventData.player] || { yellow: 0, red: 0 };
        const newYellow = (currentCards.yellow || 0) + 1;

        updates[cardKey] = {
          ...currentCards,
          yellow: newYellow,
          yellowSource: eventData.source || 'player'  // Track if bench or regular
        };

        // Always increment global yellow counter
        updates[`yellowCards.${isLocal ? 'local' : 'rival'}`] = increment(1);

        // Increment fouls if this is a protest (for bench cards)
        if (eventData.detail === 'Protesta') {
          updates[`fouls.${isLocal ? 'local' : 'visitor'}`] = increment(1);
        }

        // AUTO-GENERATE ROJA IF SECOND YELLOW
        if (newYellow >= 2) {
          // 1. Save automatic Tarjeta Roja event
          await addDoc(eventsRef, {
            type: 'Tarjeta Roja',
            team: eventData.team,
            player: eventData.player,
            minute: eventData.minute,
            period: match.period,
            detail: 'Doble amarilla automática',
            timestamp: serverTimestamp(),
          });

          // 2. Update red card count in match document
          updates[cardKey].red = (currentCards.red || 0) + 1;
          updates[cardKey].redMinuteOut = eventData.minute;
          updates[`redCards.${isLocal ? 'local' : 'rival'}`] = increment(1);

          // 3. Auto-remove expelled player from court (local team only)
          if (eventData.team === 'local') {
            const expelledPlayer = roster.find((p) => p.name === eventData.player && p.onCourt);
            if (expelledPlayer) {
              handleToggleOnCourt(expelledPlayer.id, false);
            }
          }
        }
      }
      if (eventData.type === 'Tarjeta Roja') {
        updates[`redCards.${isLocal ? 'local' : 'rival'}`] = increment(1);
        // Track card per player
        const cardKey = `playerCards.${isLocal ? 'local' : 'rival'}.${eventData.player}`;
        const currentCards = match?.playerCards?.[isLocal ? 'local' : 'rival']?.[eventData.player] || { yellow: 0, red: 0 };
        updates[cardKey] = {
          ...currentCards,
          red: (currentCards.red || 0) + 1,
          redMinuteOut: eventData.minute  // Save expulsion minute
        };
      }
      // Note: Tarjeta Banquillo is now unified with Tarjeta Amarilla (with source='bench')
      // Handled in the Tarjeta Amarilla block above

      if (Object.keys(updates).length > 0) {
        await updateDoc(matchRef, updates);
      }
    } catch (error) {
      console.error('Error recording event:', error);
    }
  };

  const handleExpulsionReturn = (playerName, team, returnMinute) => {
    if (!user || !match) return;

    try {
      const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
      const isLocal = team === 'local';
      const cardKey = `playerCards.${isLocal ? 'local' : 'rival'}.${playerName}`;
      const currentCards = match?.playerCards?.[isLocal ? 'local' : 'rival']?.[playerName] || { yellow: 0, red: 0 };

      updateDoc(matchRef, {
        [cardKey]: {
          ...currentCards,
          redMinuteIn: returnMinute  // Save return minute
        },
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error recording expulsion return:', error);
    }
  };

  const handleSaveNote = async (eventId, noteText) => {
    if (!user || !eventId || !noteText.trim()) return;

    try {
      const eventRef = doc(db, 'users', user.uid, 'matches', 'current', 'events', eventId);

      await updateDoc(eventRef, {
        notes: {
          text: noteText,
          author: user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleDeleteNote = async (eventId) => {
    if (!user || !eventId) return;

    try {
      const eventRef = doc(db, 'users', user.uid, 'matches', 'current', 'events', eventId);

      await updateDoc(eventRef, {
        notes: null,
      });
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const handleUndo = async (type, team) => {
    if (!user) return;

    // Find latest event of this type+team
    const target = events.find((e) => e.type === type && e.team === team);
    if (!target) return;

    try {
      const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
      const eventRef = doc(db, 'users', user.uid, 'matches', 'current', 'events', target.id);

      // Prepare updates
      const updates = {};
      const isLocal = target.team === 'local';
      const cardTeam = isLocal ? 'local' : 'rival';

      // Reverse specific counters
      if (target.type === 'Gol') {
        updates[isLocal ? 'localScore' : 'visitorScore'] = increment(-1);
      }

      if (target.type === 'Falta') {
        updates[`fouls.${isLocal ? 'local' : 'visitor'}`] = increment(-1);
      }

      if (target.type === 'Tarjeta Amarilla') {
        // Remove yellow card from playerCards (covers both regular and bench cards now)
        const cardKey = `playerCards.${cardTeam}.${target.player}`;
        const currentCards = match?.playerCards?.[cardTeam]?.[target.player];
        if (currentCards) {
          updates[cardKey] = {
            ...currentCards,
            yellow: Math.max(0, (currentCards.yellow || 1) - 1),
          };
        }
        // Also remove associated red card if this was a double yellow
        const redAfterDouble = events.find(
          (e) =>
            e.type === 'Tarjeta Roja' &&
            e.team === team &&
            e.player === target.player &&
            e.detail === 'Doble amarilla automática'
        );
        if (redAfterDouble) {
          // Delete the auto-generated red card
          await deleteDoc(doc(db, 'users', user.uid, 'matches', 'current', 'events', redAfterDouble.id));
          updates[`redCards.${isLocal ? 'local' : 'rival'}`] = increment(-1);
        }
        // Decrement fouls if this was a protest (bench card with protest)
        if (target.detail === 'Protesta') {
          updates[`fouls.${isLocal ? 'local' : 'visitor'}`] = increment(-1);
        }
      }

      if (target.type === 'Tarjeta Roja') {
        // Remove red card from playerCards including expulsion info
        const cardKey = `playerCards.${cardTeam}.${target.player}`;
        const currentCards = match?.playerCards?.[cardTeam]?.[target.player];
        if (currentCards) {
          const updated = {
            ...currentCards,
            red: Math.max(0, (currentCards.red || 1) - 1),
          };
          // Remove expulsion/return minutes
          delete updated.redMinuteOut;
          delete updated.redMinuteIn;
          updates[cardKey] = updated;
        }
        updates[`redCards.${isLocal ? 'local' : 'rival'}`] = increment(-1);

        // Restore player to court (local team only)
        if (target.team === 'local') {
          const expelledPlayer = roster.find((p) => p.name === target.player && !p.onCourt);
          if (expelledPlayer) {
            handleToggleOnCourt(expelledPlayer.id, true);
          }
        }
      }

      // Note: Tarjeta Banquillo is now unified with Tarjeta Amarilla
      // Handled in the Tarjeta Amarilla block above

      if (target.type === 'Timeout') {
        updates[`timeouts.${isLocal ? 'local' : 'visitor'}`] = increment(-1);
      }

      // Delete event
      await deleteDoc(eventRef);

      // Apply all updates
      if (Object.keys(updates).length > 0) {
        await updateDoc(matchRef, updates);
      }
    } catch (error) {
      console.error('Error undoing event:', error);
    }
  };

  const handleFinish = async () => {
    if (!user || !match) return;

    try {
      console.log('🔄 handleFinish started');

      // Archive match + events
      const archiveRef = collection(db, 'users', user.uid, 'archive');
      await addDoc(archiveRef, {
        ...match,
        events: events.map(({ id, ...rest }) => rest),
        roster: roster.filter((p) => p.isCalled),
        archivedAt: serverTimestamp(),
      });
      console.log('✅ Match archived');

      // Generate shareable report URL
      let shareUrl = `https://example.com/report/${Date.now()}`;
      console.log('📋 Fallback shareUrl:', shareUrl);
      try {
        console.log('⏳ Calling generateShareableReportUrl...');
        const url = await generateShareableReportUrl(user.uid, match, events);
        console.log('✅ generateShareableReportUrl returned:', url);
        if (url) {
          shareUrl = url;
          console.log('✅ Using generated URL:', shareUrl);
        }
      } catch (shareError) {
        console.error('❌ Error generating share URL:', shareError);
      }

      // Set URL and show modal
      console.log('📍 Setting pdfUrl to:', shareUrl);
      console.log('📍 Setting shareModalOpen to: true');
      setPdfUrl(shareUrl);
      setShareModalOpen(true);
      console.log('✅ Share modal should be visible now');
    } catch (error) {
      console.error('❌ Error finishing match:', error);
    }
  };

  const resetMatch = async () => {
    if (!user) return;
    try {
      console.log('🔄 Starting match reset...');
      // Reset match - comprehensive reset of all fields
      const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
      await updateDoc(matchRef, {
        localScore: 0,
        visitorScore: 0,
        'fouls.local': 0,
        'fouls.visitor': 0,
        'fouls.visitor': 0,
        'yellowCards.local': 0,
        'yellowCards.rival': 0,
        'redCards.local': 0,
        'redCards.rival': 0,
        playerCards: { local: {}, rival: {} },
        'timeouts.local': 0,
        'timeouts.visitor': 0,
        'kickoff.local': false,
        'kickoff.visitor': false,
        'pj.local': false,
        'pj.visitor': false,
        period: '1ª Parte',
        date: new Date().toISOString(),
      });
      console.log('✅ Match document reset');

      // Reset roster - clear all players' isCalled and onCourt states
      const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');
      const resetPlayers = roster.map(p => ({ ...p, isCalled: false, onCourt: false }));
      console.log('📋 Resetting', resetPlayers.length, 'players');
      await updateDoc(rosterRef, { players: resetPlayers });
      console.log('✅ Roster reset completed');

      // Delete all events
      const eventsRef = collection(db, 'users', user.uid, 'matches', 'current', 'events');
      const evSnap = await getDocs(eventsRef);
      await Promise.all(evSnap.docs.map((d) => deleteDoc(d.ref)));
      console.log('✅ Events deleted');
    } catch (error) {
      console.error('❌ Error resetting match:', error);
    }
  };

  const handleToggleOnCourt = (playerId, onCourt) => {
    if (!user || roster.length === 0) return;
    const updatedRoster = roster.map((p) =>
      p.id === playerId ? { ...p, onCourt } : p
    );
    const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');
    updateDoc(rosterRef, { players: updatedRoster });
  };

  const handleCloseShareModal = async () => {
    setShareModalOpen(false);
    setPdfUrl(null);
    await resetMatch();
  };

  return (
    <>
      {/* Share modal */}
      <ShareMatchModal
        open={shareModalOpen}
        onClose={handleCloseShareModal}
        match={match}
        pdfUrl={pdfUrl}
      />

      <Routes>
        <Route path="/tracker" element={
          <TrackerView
            match={match}
            roster={roster}
            events={events}
            onUpdateMatch={handleUpdateMatch}
            onAction={handleAction}
            onUndo={handleUndo}
            onToggleOnCourt={handleToggleOnCourt}
            onFinish={handleFinish}
            onExpulsionReturn={handleExpulsionReturn}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
          />
        } />
        <Route path="/roster" element={<RosterManager />} />
        <Route path="/history" element={<HistoryView />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/report" element={<MatchReport />} />
        <Route path="/jugadores" element={<PlayerDetailView />} />
        <Route path="/" element={<Navigate to="/tracker" replace />} />
        <Route path="*" element={<Navigate to="/tracker" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
