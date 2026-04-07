import { useState } from 'react';
import { db } from '../services/firebase';
import { doc, collection, addDoc, serverTimestamp, runTransaction, increment } from 'firebase/firestore';
import { EVENT_TYPES, TEAMS } from '../utils/constants';

export function useMatchActions(userId, matchId) {
  const [modal, setModal] = useState({ type: null, open: false });
  const [pending, setPending] = useState(null);

  const closeModal = () => {
    setModal({ type: null, open: false });
    setPending(null);
  };

  // Record event in Firestore
  const recordEvent = async (eventData) => {
    if (!userId || !matchId) return;

    const eventsRef = collection(db, 'users', userId, 'matches', matchId, 'events');

    await addDoc(eventsRef, {
      ...eventData,
      timestamp: serverTimestamp(),
    });
  };

  // Handle goal
  const handleGoal = (team) => {
    setPending({ type: EVENT_TYPES.GOAL, team });
    setModal({ type: 'playerSelect', open: true });
  };

  // Handle foul
  const handleFoul = (team) => {
    setPending({ type: EVENT_TYPES.FOUL, team });
    setModal({ type: 'minuteSelect', open: true });
  };

  // Handle card
  const handleCard = (cardType, team) => {
    setPending({ type: cardType, team });
    setModal({ type: 'minuteSelect', open: true });
  };

  // Process after player select
  const onPlayerSelected = (player) => {
    if (pending?.type === EVENT_TYPES.GOAL) {
      setPending(prev => ({ ...prev, player: player.name }));
      setModal({ type: 'minuteSelect', open: true });
    }
  };

  // Process after minute select
  const onMinuteSelected = async (minute) => {
    if (!pending) return;

    try {
      const matchRef = doc(db, 'users', userId, 'matches', matchId);
      const eventsRef = collection(db, 'users', userId, 'matches', matchId, 'events');

      await runTransaction(db, async (transaction) => {
        // Record event
        const eventDoc = {
          type: pending.type,
          team: pending.team,
          player: pending.player || 'N/A',
          minute: String(minute),
          period: 'TODO', // Will be set from match state
        };

        // Add to events collection
        await addDoc(eventsRef, {
          ...eventDoc,
          timestamp: serverTimestamp(),
        });

        // Update match if it's a goal
        if (pending.type === EVENT_TYPES.GOAL) {
          const key = pending.team === TEAMS.LOCAL ? 'localScore' : 'visitorScore';
          transaction.update(matchRef, {
            [key]: increment(1),
          });
        }

        // Update fouls if it's a foul
        if (pending.type === EVENT_TYPES.FOUL) {
          const key = `fouls.${pending.team === TEAMS.LOCAL ? 'local' : 'visitor'}`;
          transaction.update(matchRef, {
            [key]: increment(1),
          });
        }
      });

      closeModal();
    } catch (error) {
      console.error('Error recording event:', error);
    }
  };

  return {
    modal,
    setModal,
    closeModal,
    pending,
    handleGoal,
    handleFoul,
    handleCard,
    onPlayerSelected,
    onMinuteSelected,
    recordEvent,
  };
}
