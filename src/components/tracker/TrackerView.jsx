import { useState, useMemo, useEffect, useRef } from 'react';
import { Header } from '../layout/Header';
import { BottomNav } from '../layout/BottomNav';
import { Scoreboard } from './Scoreboard';
import { ActionPanel } from './ActionPanel';
import { CourtControl } from './CourtControl';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { PlayerSelectModal } from '../modals/PlayerSelectModal';
import { MinuteSelectModal } from '../modals/MinuteSelectModal';
import { FoulLimitModal } from '../modals/FoulLimitModal';
import { DoubleYellowModal } from '../modals/DoubleYellowModal';
import { TimeoutModal } from '../modals/TimeoutModal';
import { ShieldPickerModal } from '../modals/ShieldPickerModal';
import { ExpulsionModal } from '../modals/ExpulsionModal';
import { CourtZoneSelector } from '../modals/CourtZoneSelector';
import { GoalTypeModal } from '../modals/GoalTypeModal';
import { ProtestModal } from '../modals/ProtestModal';
import { EventNoteModal } from '../modals/EventNoteModal';
import { EventNoteDisplay } from '../common/EventNoteDisplay';
import { ChevronDown, ChevronUp, Trash2, ImageIcon, MessageCircle } from 'lucide-react';
import { calcStats } from '../../utils/stats';
import { triggerConfetti, triggerFlash, triggerShake } from '../../utils/confetti';
import clsx from 'clsx';

// ── Inline mini-modals ──────────────────────────────────────────────

function DorsalInputModal({ open, onClose, onSelect, title = 'Dorsal rival' }) {
  const [dorsal, setDorsal] = useState('');
  if (!open) return null;

  const handleSubmit = () => {
    const val = dorsal.trim();
    if (val) {
      onSelect(val);
      setDorsal('');
    }
  };

  return (
    <Modal open={open} onClose={() => { setDorsal(''); onClose(); }} title={title} size="sm">
      <div className="space-y-4">
        <input
          type="number"
          inputMode="numeric"
          autoFocus
          value={dorsal}
          onChange={(e) => setDorsal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Ej: 7"
          className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white text-center text-2xl font-black focus:outline-none focus:border-blue-500"
        />
        <Button onClick={handleSubmit} variant="primary" className="w-full" disabled={!dorsal.trim()}>
          Confirmar
        </Button>
      </div>
    </Modal>
  );
}

function AssistSelectModal({ open, onClose, roster, scorerPlayer, onSelect }) {
  const options = useMemo(() => {
    const others = roster
      .filter((p) => p.isCalled && p.name !== scorerPlayer)
      .map((p) => ({ id: p.id, label: `${p.dorsal} ${p.name}`, value: p.name }));
    return [{ id: '__none__', label: 'Sin asistencia', value: null }, ...others];
  }, [roster, scorerPlayer]);

  return (
    <Modal open={open} onClose={onClose} title="Asistencia" size="md">
      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.value)}
            className={clsx(
              'border border-slate-700 rounded-lg p-4 text-center font-bold uppercase text-white transition-colors',
              opt.id === '__none__'
                ? 'bg-slate-700 hover:bg-slate-600 col-span-2'
                : 'bg-slate-800 hover:bg-slate-700'
            )}
          >
            <div className="text-xs">{opt.label}</div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

function BenchCardModal({ open, onClose, onSelect, roster = [], team = 'local', events = [] }) {
  const roles = ['Entrenador', '2.o Entrenador', 'Delegado', 'Fisio'];
  const [mode, setMode] = useState('person'); // 'person' | 'player' | 'dorsal' (solo rival)
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [dorsal, setDorsal] = useState('');
  const [hasDoubleYellow, setHasDoubleYellow] = useState(false);
  const [selectionMade, setSelectionMade] = useState(false);

  // When modal opens or team changes, set the correct initial mode
  useEffect(() => {
    if (open) {
      // Both LOCAL and RIVAL start with 'person' mode
      setMode('person');
      setSelectionMade(false);
    }
  }, [open, team]);

  const handleConfirm = () => {
    if (mode === 'person' && selectedRole) {
      onSelect({
        role: selectedRole,
        benchTarget: { type: 'person', target: selectedRole }
      });
      setSelectionMade(true);
      resetState();
    } else if (mode === 'player' && selectedPlayer) {
      onSelect({
        role: selectedPlayer,
        benchTarget: { type: 'player', target: selectedPlayer }
      });
      setSelectionMade(true);
      resetState();
    } else if (mode === 'dorsal' && dorsal.trim()) {
      onSelect({
        role: `#${dorsal}`,
        benchTarget: { type: 'dorsal', target: dorsal }
      });
      setSelectionMade(true);
      resetState();
    }
  };

  const resetState = () => {
    setSelectedRole(null);
    setSelectedPlayer(null);
    setDorsal('');
    setHasDoubleYellow(false);
  };

  const calledPlayers = roster.filter(p => p.isCalled);

  // Check if rival player (by dorsal) has yellow card
  const checkRivalYellowCard = (playerDorsal) => {
    const yellows = events.filter(
      (e) =>
        e.type === 'Tarjeta Amarilla' &&
        e.team === 'rival' &&
        e.player === `#${playerDorsal}`
    );
    return yellows.length >= 1;
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        resetState();
        setMode(team === 'rival' ? 'dorsal' : 'person');
        // Only call parent onClose if no selection was made (user manually closed modal)
        // If a selection was made, the parent will handle state via handleBenchCardSelected
        if (!selectionMade) {
          onClose();
        }
        setSelectionMade(false);
      }}
      title="Tarjeta de banquillo"
      size="md"
    >
      <div className="space-y-4">
        {/* Mode selector */}
        <div className="flex gap-2">
          {/* Persona button - for both LOCAL and RIVAL */}
          <button
            onClick={() => { setMode('person'); setSelectedPlayer(null); setDorsal(''); }}
            className={clsx(
              'flex-1 px-4 py-2 rounded-lg font-bold text-sm uppercase transition-colors',
              mode === 'person'
                ? 'bg-orange-600 border-orange-500 text-white'
                : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
            )}
          >
            👤 Persona
          </button>

          {/* Jugador button - only for LOCAL */}
          {team === 'local' && (
            <button
              onClick={() => { setMode('player'); setSelectedRole(null); setDorsal(''); }}
              className={clsx(
                'flex-1 px-4 py-2 rounded-lg font-bold text-sm uppercase transition-colors',
                mode === 'player'
                  ? 'bg-orange-600 border-orange-500 text-white'
                  : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
              )}
            >
              ⚽ Jugador
            </button>
          )}

          {/* Dorsal button - only for RIVAL */}
          {team === 'rival' && (
            <button
              onClick={() => { setMode('dorsal'); setSelectedRole(null); setSelectedPlayer(null); }}
              className={clsx(
                'flex-1 px-4 py-2 rounded-lg font-bold text-sm uppercase transition-colors',
                mode === 'dorsal'
                  ? 'bg-orange-600 border-orange-500 text-white'
                  : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
              )}
            >
              # Dorsal
            </button>
          )}
        </div>

        {/* Person mode */}
        {mode === 'person' && (
          <div className="grid grid-cols-2 gap-3">
            {roles.map((role) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={clsx(
                  'border rounded-lg p-3 text-center font-bold text-xs uppercase transition-colors',
                  selectedRole === role
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                )}
              >
                {role}
              </button>
            ))}
          </div>
        )}

        {/* Player mode */}
        {mode === 'player' && (
          <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
            {calledPlayers.length > 0 ? (
              calledPlayers.map((player) => (
                <button
                  key={player.id}
                  onClick={() => setSelectedPlayer(player.name)}
                  className={clsx(
                    'border rounded-lg p-3 text-center font-bold text-xs uppercase transition-colors',
                    selectedPlayer === player.name
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                  )}
                >
                  {player.dorsal} {player.name}
                </button>
              ))
            ) : (
              <p className="text-slate-400 text-xs col-span-2 text-center py-4">
                Sin jugadores convocados
              </p>
            )}
          </div>
        )}

        {/* Dorsal input mode (rival only) */}
        {mode === 'dorsal' && team === 'rival' && (
          <>
            <input
              type="number"
              inputMode="numeric"
              autoFocus
              value={dorsal}
              onChange={(e) => {
                setDorsal(e.target.value);
                if (e.target.value.trim()) {
                  setHasDoubleYellow(checkRivalYellowCard(e.target.value));
                } else {
                  setHasDoubleYellow(false);
                }
              }}
              placeholder="Ej: 7"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white text-center text-2xl font-black focus:outline-none focus:border-blue-500"
            />
            {hasDoubleYellow && dorsal && (
              <div className="bg-red-900/50 border border-red-700 rounded-lg p-3 text-center text-sm text-red-200">
                ⚠️ Este jugador ya tiene tarjeta amarilla (segunda tarjeta = roja)
              </div>
            )}
          </>
        )}

        <Button
          onClick={handleConfirm}
          variant="primary"
          className="w-full"
          disabled={
            mode === 'person'
              ? !selectedRole
              : mode === 'player'
              ? !selectedPlayer
              : !dorsal.trim()
          }
        >
          Confirmar
        </Button>
      </div>
    </Modal>
  );
}

// ── Event label helpers ─────────────────────────────────────────────

const EVENT_EMOJI = {
  Gol: '⚽',
  Falta: '🛑',
  'Tarjeta Amarilla': '🟨',
  'Tarjeta Roja': '🟥',
  'Tarjeta Banquillo': '⚠️',
};

function eventLabel(ev) {
  const emoji = EVENT_EMOJI[ev.type] || '';
  const team = ev.team === 'local' ? 'LOC' : 'RIV';
  const player = ev.player && ev.player !== 'N/A' ? ` ${ev.player}` : '';
  const assist = ev.assist ? ` (ast: ${ev.assist})` : '';
  const detail = ev.detail ? ` [${ev.detail}]` : '';
  return `${emoji} ${ev.minute}' ${team}${player}${assist}${detail}`;
}

// ── Flow steps enum ─────────────────────────────────────────────────

const STEP = {
  IDLE: 'idle',
  GOAL_TYPE: 'goalType',
  PLAYER_SELECT: 'playerSelect',
  ASSIST_SELECT: 'assistSelect',
  DORSAL_INPUT: 'dorsalInput',
  MINUTE_SELECT: 'minuteSelect',
  BENCH_CARD: 'benchCard',
  PROTEST_SELECT: 'protestSelect',
  FOUL_PLAYER_SELECT: 'foulPlayerSelect',
};

// ── Main component ──────────────────────────────────────────────────

export function TrackerView({
  match,
  roster,
  events = [],
  onUpdateMatch,
  onAction,
  onUndo,
  onToggleOnCourt,
  onFinish,
  onExpulsionReturn,
  onSaveNote,
  onDeleteNote,
}) {
  // Settings modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [matchData, setMatchData] = useState({
    localTeam: match?.localTeam || '',
    rivalTeam: match?.rivalTeam || '',
    competition: match?.competition || '',
    round: match?.round || '',
    teamLogos: match?.teamLogos || { local: '', rival: '' },
  });

  // Confirm finalize
  const [confirmFinish, setConfirmFinish] = useState(false);

  // Event feed
  const [feedOpen, setFeedOpen] = useState(false);

  // Foul limit warning
  const [foulWarning, setFoulWarning] = useState({ open: false, team: null, fouls: 0 });

  // Double yellow warning
  const [doubleYellowModal, setDoubleYellowModal] = useState({ open: false, playerName: null, team: null, minute: null });

  // Timeout modal
  const [timeoutModal, setTimeoutModal] = useState({ open: false, team: null });

  // Shield picker modal
  const [shieldPickerModal, setShieldPickerModal] = useState({ open: false, team: null });

  // Expulsion modal (tarjeta roja)
  const [expulsionModal, setExpulsionModal] = useState({ open: false, playerName: null, team: null, minute: null });

  // Zone selector modal
  const [zoneModal, setZoneModal] = useState({
    open: false,
    eventType: null,
    playerName: null,
    minute: null,
    pendingEvent: null
  });

  // Event note modal
  const [noteModal, setNoteModal] = useState({ open: false, eventId: null, event: null });

  // Panel perspective (swapped = rival view)
  const [swapped, setSwapped] = useState(false);

  // Action flow state
  const [step, setStep] = useState(STEP.IDLE);
  const [pending, setPending] = useState(null);
  const [protestSelected, setProtestSelected] = useState(null); // Track protest separately
  const [currentTeam, setCurrentTeam] = useState('local'); // Track current team separately

  // ── Settings ────────────────────────────────────────────────────

  const handleSaveSettings = () => {
    onUpdateMatch(matchData);
    setSettingsOpen(false);
  };

  const handleTeamColorChange = (team, color) => {
    onUpdateMatch({
      teamColors: {
        ...match.teamColors,
        [team]: color,
      },
    });
  };

  const handleToggleSaque = (team) => {
    const key = team === 'local' ? 'kickoff.local' : 'kickoff.visitor';
    onUpdateMatch({
      [key]: !match?.kickoff?.[team === 'local' ? 'local' : 'visitor'],
    });
  };

  const handleTogglePJ = (team) => {
    const key = team === 'local' ? 'pj.local' : 'pj.visitor';
    onUpdateMatch({
      [key]: !match?.pj?.[team === 'local' ? 'local' : 'visitor'],
    });
  };

  // ── Reset flow ──────────────────────────────────────────────────

  const resetFlow = () => {
    setStep(STEP.IDLE);
    setPending(null);
    setProtestSelected(null);
  };

  // ── Check double-yellow → auto red ─────────────────────────────

  const checkDoubleYellow = (team, playerIdentifier) => {
    const yellows = events.filter(
      (e) =>
        e.type === 'Tarjeta Amarilla' &&
        e.team === team &&
        e.player === playerIdentifier
    );
    return yellows.length >= 1; // already has 1 → this makes 2
  };

  // ── Handle double yellow modal close ─────────────────────────────

  const handleDoubleYellowClose = () => {
    // Modal is now just informative - red is already auto-generated in App.jsx handleAction()
    setDoubleYellowModal({ open: false, playerName: null, team: null, minute: null, isBenchCard: false });
    resetFlow();
  };

  // ── Handle timeout ───────────────────────────────────────────────

  const handleTimeoutClick = (team) => {
    setTimeoutModal({ open: true, team });
  };

  // ── Handle shield picker ───────────────────────────────────────────

  const handleShieldSelected = (shieldUrl) => {
    const team = shieldPickerModal.team;
    if (team) {
      setMatchData({
        ...matchData,
        teamLogos: {
          ...matchData.teamLogos,
          [team === 'local' ? 'local' : 'rival']: shieldUrl,
        },
      });
    }
    setShieldPickerModal({ open: false, team: null });
  };

  const handleTimeoutConfirm = (team) => {
    const isLocal = team === 'local';
    const currentTimeouts = isLocal ? match?.timeouts?.local || 0 : match?.timeouts?.visitor || 0;

    if (currentTimeouts < 1) {
      // Record timeout event
      const timeoutEvent = {
        type: 'Timeout',
        team: team,
        player: 'N/A',
        minute: '0', // Will be set by tracker
        detail: `Tiempo muerto ${currentTimeouts + 1}`,
      };
      triggerEventAnimation(timeoutEvent);
      onAction(timeoutEvent);

      // Increment timeout counter
      onUpdateMatch({
        [`timeouts.${isLocal ? 'local' : 'visitor'}`]: currentTimeouts + 1,
      });
    }

    setTimeoutModal({ open: false, team: null });
  };

  const handleExpulsionConfirm = (data) => {
    if (onExpulsionReturn) {
      onExpulsionReturn(data.playerName, data.team, data.returnMinute);
    }
    setExpulsionModal({ open: false, playerName: null, team: null, minute: null });
    resetFlow();
  };

  const handleExpulsionClose = () => {
    setExpulsionModal({ open: false, playerName: null, team: null, minute: null });
    resetFlow();
  };

  // ── Handle notes ───────────────────────────────────────────────

  const handleOpenNoteModal = (eventId, event) => {
    setNoteModal({ open: true, eventId, event });
  };

  const handleCloseNoteModal = () => {
    setNoteModal({ open: false, eventId: null, event: null });
  };

  const handleSaveNoteClick = (noteText) => {
    if (noteModal.eventId && onSaveNote) {
      onSaveNote(noteModal.eventId, noteText);
    }
    handleCloseNoteModal();
  };

  const handleDeleteNoteClick = () => {
    if (noteModal.eventId && onDeleteNote) {
      onDeleteNote(noteModal.eventId);
    }
    handleCloseNoteModal();
  };

  // ── Trigger event animations ──────────────────────────────────

  const triggerEventAnimation = (eventData) => {
    // Trigger appropriate animation based on event type
    if (eventData.type === 'Gol') {
      // Confetti for goal
      triggerConfetti();

      // Flash the score based on team
      const scoreSelector = eventData.team === 'local' ? '[data-score-local]' : '[data-score-rival]';
      const scoreElement = document.querySelector(scoreSelector);
      if (scoreElement) {
        triggerFlash(scoreElement, 'animate-goal-flash', 1000);
      }
    } else if (eventData.type === 'Tarjeta Amarilla') {
      // Shake animation for yellow card (handled by CourtControl)
    } else if (eventData.type === 'Tarjeta Roja') {
      // Red flash and shake for red card (handled by CourtControl)
    } else if (eventData.type === 'Timeout') {
      // Pulse animation for timeout (handled by Scoreboard)
    }
  };

  // ── Handle zone selection ──────────────────────────────────

  const handleZoneSelected = (zone) => {
    if (zoneModal.pendingEvent) {
      // Add zone to pending event and save
      const eventWithZone = { ...zoneModal.pendingEvent, zone: String(zone) };
      triggerEventAnimation(eventWithZone);
      onAction(eventWithZone);
    }
    setZoneModal({ open: false, eventType: null, playerName: null, minute: null, pendingEvent: null });
    resetFlow();
  };

  const handleZoneSkip = () => {
    if (zoneModal.pendingEvent) {
      // Save event without zone
      triggerEventAnimation(zoneModal.pendingEvent);
      onAction(zoneModal.pendingEvent);
    }
    setZoneModal({ open: false, eventType: null, playerName: null, minute: null, pendingEvent: null });
    resetFlow();
  };

  // ── Save event (final step) ─────────────────────────────────────

  const saveEvent = (eventData) => {
    console.log('saveEvent called with:', eventData);
    // Events that should ask for zone
    const zoneEvents = ['Gol', 'Falta', 'Tarjeta Amarilla', 'Tarjeta Roja'];

    if (zoneEvents.includes(eventData.type)) {
      // Show zone selector first
      setZoneModal({
        open: true,
        eventType: eventData.type,
        playerName: eventData.player || eventData.receivedBy || '#?',
        minute: eventData.minute,
        pendingEvent: eventData
      });
      // Don't reset flow yet - wait for zone selection
    } else {
      // For other events, save directly
      console.log('Saving event directly:', eventData);
      triggerEventAnimation(eventData);
      console.log('Calling onAction with:', eventData);
      onAction(eventData);
      console.log('onAction called');
      // App.jsx (handleAction) will handle incrementing fouls if it's a bench card with protest
    }

    // Check for double yellow and show modal
    if (
      eventData.type === 'Tarjeta Amarilla' &&
      checkDoubleYellow(eventData.team, eventData.player)
    ) {
      setDoubleYellowModal({
        open: true,
        playerName: eventData.player,
        team: eventData.team,
        minute: eventData.minute,
      });
      // Don't reset flow yet - wait for modal close
    } else if (eventData.type === 'Tarjeta Roja') {
      // Show expulsion modal to register return minute
      setExpulsionModal({
        open: true,
        playerName: eventData.player,
        team: eventData.team,
        minute: eventData.minute,
      });
      // Don't reset flow yet - wait for modal close
    }
  };

  // ── Action dispatcher ───────────────────────────────────────────

  const handleAction = (action, team) => {
    // Always track the current team
    setCurrentTeam(team);

    // --- LOCAL team ---
    if (team === 'local') {
      switch (action) {
        case 'gol':
          setPending({ type: 'Gol', team });
          setStep(STEP.GOAL_TYPE);
          break;
        case 'falta':
          // Falta local: jugador nuestro comete la falta
          setPending({ type: 'Falta', team });
          setStep(STEP.PLAYER_SELECT);
          break;
        case 'amarilla':
          setPending({ type: 'Tarjeta Amarilla', team });
          setStep(STEP.PLAYER_SELECT);
          break;
        case 'roja':
          setPending({ type: 'Tarjeta Roja', team });
          setStep(STEP.PLAYER_SELECT);
          break;
        case 't.banquillo':
          setPending({ type: 'Tarjeta Amarilla', team, source: 'bench' });
          setStep(STEP.BENCH_CARD);
          break;
        default:
          break;
      }
    }

    // --- RIVAL team ---
    if (team === 'rival') {
      switch (action) {
        case 'gol':
          setPending({ type: 'Gol', team });
          setStep(STEP.GOAL_TYPE);
          break;
        case 'falta':
          // "Who gets fouled?" → pick local player
          setPending({ type: 'Falta', team });
          setStep(STEP.FOUL_PLAYER_SELECT);
          break;
        case 'amarilla':
          setPending({ type: 'Tarjeta Amarilla', team });
          setStep(STEP.DORSAL_INPUT);
          break;
        case 'roja':
          setPending({ type: 'Tarjeta Roja', team });
          setStep(STEP.DORSAL_INPUT);
          break;
        case 't.banquillo':
          setPending({ type: 'Tarjeta Amarilla', team, source: 'bench' });
          setStep(STEP.BENCH_CARD);
          break;
        default:
          break;
      }
    }
  };

  // ── Undo dispatcher ─────────────────────────────────────────────

  const handleUndoAction = (action, team) => {
    const typeMap = {
      gol: 'Gol',
      falta: 'Falta',
      amarilla: 'Tarjeta Amarilla',
      roja: 'Tarjeta Roja',
      't.banquillo': 'Tarjeta Amarilla',  // Now unified under Tarjeta Amarilla
    };
    const type = typeMap[action];
    if (type && onUndo) {
      onUndo(type, team);
    }
  };

  // ── Flow callbacks ──────────────────────────────────────────────

  // Goal type selected (normal, 10m, penalty)
  const handleGoalTypeSelected = (goalType) => {
    if (!pending) return;
    const nextStep = pending.team === 'local' ? STEP.PLAYER_SELECT : STEP.DORSAL_INPUT;
    setPending((prev) => ({ ...prev, goalType }));
    setStep(nextStep);
  };

  // Player selected (local team: gol, amarilla, roja, falta)
  const handlePlayerSelected = (player) => {
    if (!pending) return;

    if (pending.type === 'Gol') {
      // Check goal type
      if (pending.goalType === '10m' || pending.goalType === 'penalty') {
        // No assist needed for 10m or penalty
        setPending((prev) => ({ ...prev, player: player.name }));
        setStep(STEP.MINUTE_SELECT);
      } else {
        // Normal goal: show assist select
        setPending((prev) => ({ ...prev, player: player.name }));
        setStep(STEP.ASSIST_SELECT);
      }
    } else if (
      pending.type === 'Tarjeta Amarilla' ||
      pending.type === 'Tarjeta Roja'
    ) {
      // Next: minute select
      setPending((prev) => ({ ...prev, player: player.name }));
      setStep(STEP.MINUTE_SELECT);
    } else if (pending.type === 'Falta') {
      // Next: minute select (who committed the foul)
      setPending((prev) => ({ ...prev, player: player.name }));
      setStep(STEP.MINUTE_SELECT);
    }
  };

  // Assist selected
  const handleAssistSelected = (assistName) => {
    setPending((prev) => ({ ...prev, assist: assistName }));
    setStep(STEP.MINUTE_SELECT);
  };

  // Dorsal entered (rival)
  const handleDorsalEntered = (dorsal) => {
    setPending((prev) => ({ ...prev, player: `#${dorsal}` }));
    setStep(STEP.MINUTE_SELECT);
  };

  // Foul: local player who received the foul
  const handleFoulPlayerSelected = (player) => {
    setPending((prev) => ({ ...prev, receivedBy: player.name }));
    setStep(STEP.MINUTE_SELECT);
  };

  // Bench card details
  const handleBenchCardSelected = ({ role, benchTarget }) => {
    // Always show ProtestModal first for bench cards
    // Double yellow will be handled AFTER protest selection in handleProtestSelected
    const team = pending?.team || 'local';

    setPending((prev) => ({
      ...prev,
      player: role,
      benchTarget,
      team: team,
      source: 'bench'  // Track that this is a bench card
    }));

    // Always go to protest select modal for bench cards
    setStep(STEP.PROTEST_SELECT);
  };

  // Protest selected for bench card
  const handleProtestSelected = (hasProtest) => {
    if (!pending) return;

    // Store protest selection in pending to avoid async issues
    setPending((prev) => ({ ...prev, hasProtest }));

    // If protest is selected, trigger animation
    if (hasProtest) {
      triggerEventAnimation({
        type: 'Falta',
        team: pending.team,
        player: pending.player,
        minute: '0',
        detail: 'Por protesta'
      });
    }

    // ALWAYS go to minute select to save the bench card with protest info
    // Double yellow will be handled AFTER the bench card is saved
    setStep(STEP.MINUTE_SELECT);
  };

  // Minute selected → save
  const handleMinuteSelected = (minute) => {
    if (!pending) {
      console.log('No pending state');
      return;
    }

    // Use hasProtest from pending if this is a bench card
    let detail = pending.detail || null;
    if (pending.source === 'bench' && pending.hasProtest !== undefined) {
      detail = pending.hasProtest ? 'Protesta' : null;
    }

    const eventData = {
      type: pending.type,
      team: pending.team,
      player: pending.player || 'N/A',
      minute,
      detail: detail,
      assist: pending.assist || null,
      receivedBy: pending.receivedBy || null,
      goalType: pending.goalType || null,
      hasProtest: pending.hasProtest || false,
      source: pending.source || null,  // Pass source (bench or null for regular)
    };

    console.log('handleMinuteSelected - eventData:', eventData);
    saveEvent(eventData);

    // After saving yellow card, check if it's a second yellow and show DoubleYellowModal
    if (pending.type === 'Tarjeta Amarilla') {
      const team = pending.team || 'local';
      const isLocal = team === 'local';
      const role = pending.player;

      // Check playerCards for existing yellow cards
      const playerCards = match?.playerCards?.[isLocal ? 'local' : 'rival'] || {};
      const existingYellow = playerCards[role]?.yellow || 0;

      // If they already have a yellow (from any source), this is second yellow
      if (existingYellow >= 1) {
        // This will be a second yellow - show double yellow warning after minute selection
        setDoubleYellowModal({
          open: true,
          playerName: role,
          team: team,
          minute: minute,
          isBenchCard: pending.source === 'bench'
        });
      }
    }

    // Reset protest state after saving
    setProtestSelected(null);
  };

  // ── Sorted events for feed ──────────────────────────────────────

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      const ta = a.timestamp?.seconds || 0;
      const tb = b.timestamp?.seconds || 0;
      return tb - ta;
    });
  }, [events]);

  const recentEvents = feedOpen ? sortedEvents.slice(0, 10) : [];

  // ── Player stats for court display ───────────────────────────────

  const playerStats = useMemo(() => {
    const playerNames = roster.map(p => p.name).filter(Boolean);
    return calcStats(events, playerNames);
  }, [roster, events]);

  // ── Check for foul limits ───────────────────────────────────────
  const [shownFoulLevels, setShownFoulLevels] = useState({ local: 0, rival: 0 });

  useEffect(() => {
    if (!match) return;

    const localFouls = match.fouls?.local || 0;
    const rivalFouls = match.fouls?.visitor || 0;

    // Show modal only once when reaching 4 or 5 fouls (and not shown before at this level)
    if ((localFouls === 4 || localFouls === 5) && localFouls > shownFoulLevels.local) {
      setFoulWarning({ open: true, team: 'local', fouls: localFouls });
      setShownFoulLevels(prev => ({ ...prev, local: localFouls }));
    } else if ((rivalFouls === 4 || rivalFouls === 5) && rivalFouls > shownFoulLevels.rival) {
      setFoulWarning({ open: true, team: 'rival', fouls: rivalFouls });
      setShownFoulLevels(prev => ({ ...prev, rival: rivalFouls }));
    }
  }, [match?.fouls?.local, match?.fouls?.visitor]);

  // ── Reset timeouts when period changes ──────────────────────────

  const [lastPeriod, setLastPeriod] = useState(match?.period);

  useEffect(() => {
    if (!match || match.period === lastPeriod) return;

    // Period has changed - reset timeouts and fouls for new period
    // Per futbol sala rules: fouls reset each period (max 5 per period)
    onUpdateMatch({
      'timeouts.local': 0,
      'timeouts.visitor': 0,
      'fouls.local': 0,
      'fouls.visitor': 0,
    });

    setLastPeriod(match.period);
  }, [match?.period]);

  // ── Render ──────────────────────────────────────────────────────

  if (!match) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-center">
          <p className="mb-4">Cargando partido...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 min-h-screen bg-slate-950">
      <Header title="PARTIDO" onSettings={() => setSettingsOpen(true)} />

      <div className="max-w-2xl mx-auto">
        <Scoreboard match={match} roster={roster} onUpdateMatch={onUpdateMatch} swapped={swapped} onSwap={() => setSwapped(!swapped)} />

        {/* Action panels */}
        <div className={clsx('grid grid-cols-2 gap-3 px-4 py-3', swapped && 'flex flex-col-reverse')}>
          <div className={swapped ? 'order-2' : 'order-1'}>
            <ActionPanel
              team="local"
              teamLabel="Local"
              teamColor="text-blue-500"
              onAction={(action) => handleAction(action, 'local')}
              onUndo={(action) => handleUndoAction(action, 'local')}
              onSaque={() => handleToggleSaque('local')}
              onPJ={() => handleTogglePJ('local')}
              onTimeout={() => handleTimeoutClick('local')}
              match={match}
            />
          </div>
          <div className={swapped ? 'order-1' : 'order-2'}>
            <ActionPanel
              team="rival"
              teamLabel="Rival"
              teamColor="text-red-500"
              onAction={(action) => handleAction(action, 'rival')}
              onUndo={(action) => handleUndoAction(action, 'rival')}
              onSaque={() => handleToggleSaque('rival')}
              onPJ={() => handleTogglePJ('rival')}
              onTimeout={() => handleTimeoutClick('rival')}
              match={match}
            />
          </div>
        </div>

        {/* Court control */}
        <div className={clsx(swapped && 'transform scale-x-[-1]')}>
          <CourtControl
            roster={roster}
            onToggleOnCourt={onToggleOnCourt}
            stats={playerStats}
            playerCards={match?.playerCards?.local || {}}
            events={events}
          />
        </div>

        {/* Event feed */}
        <div className="mx-4 mb-4">
          <button
            onClick={() => setFeedOpen(!feedOpen)}
            className="w-full flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded-lg px-4 py-3 text-white font-bold text-sm uppercase tracking-wider"
          >
            <span>Eventos ({events.length})</span>
            {feedOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {feedOpen && (
            <div className="bg-slate-900 border border-t-0 border-slate-700 rounded-b-lg divide-y divide-slate-800 max-h-60 overflow-y-auto">
              {recentEvents.length === 0 ? (
                <div className="p-4 text-slate-500 text-sm text-center">
                  Sin eventos registrados
                </div>
              ) : (
                recentEvents.map((ev) => (
                  <div key={ev.id} className="px-4 py-3 text-sm text-slate-300 hover:bg-slate-800/50 transition-colors group border-b border-slate-800 last:border-b-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="truncate flex-1">{eventLabel(ev)}</span>
                      <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                        <span className="text-xs text-slate-600">
                          {ev.period}
                        </span>
                        <button
                          onClick={() => handleOpenNoteModal(ev.id, ev)}
                          className={clsx(
                            'p-1.5 rounded transition-all',
                            ev.notes
                              ? 'text-amber-400 bg-amber-900/30 hover:bg-amber-800/50'
                              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/30'
                          )}
                          title={ev.notes ? 'Editar nota' : 'Añadir nota'}
                        >
                          <MessageCircle size={16} />
                        </button>
                        <button
                          onClick={() => handleUndoAction(
                            ev.type === 'Gol' ? 'gol' :
                            ev.type === 'Falta' ? 'falta' :
                            ev.type === 'Tarjeta Amarilla' ? 'amarilla' :
                            ev.type === 'Tarjeta Roja' ? 'roja' :
                            ev.type === 'Tarjeta Banquillo' ? 't.banquillo' :
                            'gol',
                            ev.team
                          )}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-600/30 text-red-400 text-xs"
                          title="Deshacer evento"
                        >
                          ↶
                        </button>
                      </div>
                    </div>
                    {ev.notes && (
                      <div className="mt-2">
                        <EventNoteDisplay
                          note={ev.notes}
                          compact={true}
                          onEdit={() => handleOpenNoteModal(ev.id, ev)}
                          onDelete={() => handleDeleteNoteClick()}
                        />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Finalize match */}
        {onFinish && (
          <div className="mx-4 mb-6">
            {!confirmFinish ? (
              <Button
                onClick={() => setConfirmFinish(true)}
                variant="danger"
                className="w-full"
              >
                Finalizar partido
              </Button>
            ) : (
              <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 space-y-3">
                <p className="text-red-300 text-sm font-bold text-center uppercase">
                  Se archivara el partido y se borraran los datos actuales
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={() => setConfirmFinish(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={() => {
                      onFinish();
                      setConfirmFinish(false);
                    }}
                    variant="danger"
                    className="flex-1"
                  >
                    Confirmar
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modals ─────────────────────────────────────────────────── */}

      {/* Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Configurar Partido"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Equipo Local
            </label>
            <input
              type="text"
              value={matchData.localTeam}
              onChange={(e) =>
                setMatchData({ ...matchData, localTeam: e.target.value.toUpperCase() })
              }
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Equipo Rival
            </label>
            <input
              type="text"
              value={matchData.rivalTeam}
              onChange={(e) =>
                setMatchData({ ...matchData, rivalTeam: e.target.value.toUpperCase() })
              }
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Competicion
              </label>
              <input
                type="text"
                value={matchData.competition}
                onChange={(e) =>
                  setMatchData({ ...matchData, competition: e.target.value })
                }
                placeholder="Ej: Liga"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Jornada
              </label>
              <input
                type="number"
                value={matchData.round}
                onChange={(e) =>
                  setMatchData({ ...matchData, round: e.target.value })
                }
                placeholder="14"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Shield Selection */}
          <div className="border-t border-slate-700 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Escudos
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-400 mb-2">Escudo Local</p>
                <button
                  onClick={() => setShieldPickerModal({ open: true, team: 'local' })}
                  className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold py-3 rounded-lg transition-colors"
                >
                  <ImageIcon size={14} />
                  {matchData.teamLogos?.local ? '✓ Configurado' : 'Seleccionar'}
                </button>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 mb-2">Escudo Rival</p>
                <button
                  onClick={() => setShieldPickerModal({ open: true, team: 'rival' })}
                  className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold py-3 rounded-lg transition-colors"
                >
                  <ImageIcon size={14} />
                  {matchData.teamLogos?.rival ? '✓ Configurado' : 'Seleccionar'}
                </button>
              </div>
            </div>
            {(matchData.teamLogos?.local || matchData.teamLogos?.rival) && (
              <div className="mt-3 p-2 bg-slate-800/50 rounded text-xs text-slate-400">
                <p className="font-semibold mb-1">Vista previa:</p>
                <div className="flex gap-2">
                  {matchData.teamLogos?.local && (
                    <div className="flex-1 text-center">
                      <div className="h-16 bg-slate-900 rounded flex items-center justify-center mb-1 overflow-hidden">
                        <img
                          src={matchData.teamLogos.local}
                          alt="Local"
                          className="max-h-16 max-w-16 object-contain"
                        />
                      </div>
                      <p className="text-xs">Local</p>
                    </div>
                  )}
                  {matchData.teamLogos?.rival && (
                    <div className="flex-1 text-center">
                      <div className="h-16 bg-slate-900 rounded flex items-center justify-center mb-1 overflow-hidden">
                        <img
                          src={matchData.teamLogos.rival}
                          alt="Rival"
                          className="max-h-16 max-w-16 object-contain"
                        />
                      </div>
                      <p className="text-xs">Rival</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Team Colors */}
          <div className="border-t border-slate-700 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Colores de Equipos
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">
                  Color Local
                </label>
                <input
                  type="color"
                  value={match.teamColors?.local || '#2563eb'}
                  onChange={(e) => handleTeamColorChange('local', e.target.value)}
                  className="w-full h-10 rounded cursor-pointer border border-slate-700"
                  title="Cambiar color del equipo local"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">
                  Color Rival
                </label>
                <input
                  type="color"
                  value={match.teamColors?.rival || '#dc2626'}
                  onChange={(e) => handleTeamColorChange('rival', e.target.value)}
                  className="w-full h-10 rounded cursor-pointer border border-slate-700"
                  title="Cambiar color del equipo rival"
                />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Los colores se aplicarán a todos los elementos de los equipos en la app
            </p>
          </div>

          <Button onClick={handleSaveSettings} variant="primary" className="w-full">
            Guardar
          </Button>
        </div>
      </Modal>

      {/* Player select (local: gol, amarilla, roja) */}
      <PlayerSelectModal
        open={step === STEP.PLAYER_SELECT}
        onClose={resetFlow}
        roster={roster}
        onSelect={handlePlayerSelected}
        title={
          pending?.type === 'Gol'
            ? 'Goleador'
            : pending?.type === 'Tarjeta Amarilla'
            ? 'Amarilla para...'
            : pending?.type === 'Tarjeta Roja'
            ? 'Roja para...'
            : 'Seleccionar jugador'
        }
      />

      {/* Assist select (local gol only) */}
      <AssistSelectModal
        open={step === STEP.ASSIST_SELECT}
        onClose={resetFlow}
        roster={roster}
        scorerPlayer={pending?.player}
        onSelect={handleAssistSelected}
      />

      {/* Dorsal input (rival: gol, amarilla, roja) */}
      <DorsalInputModal
        open={step === STEP.DORSAL_INPUT}
        onClose={resetFlow}
        onSelect={handleDorsalEntered}
        title={
          pending?.type === 'Gol'
            ? 'Dorsal goleador rival'
            : pending?.type === 'Tarjeta Amarilla'
            ? 'Dorsal amarilla rival'
            : pending?.type === 'Tarjeta Roja'
            ? 'Dorsal roja rival'
            : 'Dorsal rival'
        }
      />

      {/* Foul player select (rival foul → who got fouled from local) */}
      <PlayerSelectModal
        open={step === STEP.FOUL_PLAYER_SELECT}
        onClose={resetFlow}
        roster={roster}
        onSelect={handleFoulPlayerSelected}
        title="A quien le hacen falta?"
      />

      {/* Goal type modal */}
      <GoalTypeModal
        open={step === STEP.GOAL_TYPE}
        onClose={resetFlow}
        onSelect={handleGoalTypeSelected}
      />

      {/* Bench card modal */}
      <BenchCardModal
        open={step === STEP.BENCH_CARD}
        onClose={resetFlow}
        onSelect={handleBenchCardSelected}
        roster={roster}
        team={pending?.team || 'local'}
        events={events}
      />

      {/* Protest modal (for yellow card) */}
      <ProtestModal
        open={step === STEP.PROTEST_SELECT}
        onClose={resetFlow}
        onSelect={handleProtestSelected}
        playerName={pending?.player}
      />

      {/* Minute select (final step for all flows) */}
      <MinuteSelectModal
        open={step === STEP.MINUTE_SELECT}
        onClose={resetFlow}
        onSelect={handleMinuteSelected}
      />


      {/* Foul limit warning */}
      <FoulLimitModal
        open={foulWarning.open}
        onClose={() => setFoulWarning({ open: false, team: null, fouls: 0 })}
        team={foulWarning.team}
        fouls={foulWarning.fouls}
      />

      {/* Double yellow warning */}
      <DoubleYellowModal
        open={doubleYellowModal.open}
        onClose={handleDoubleYellowClose}
        playerName={doubleYellowModal.playerName}
        team={doubleYellowModal.team}
      />

      {/* Timeout modal */}
      <TimeoutModal
        open={timeoutModal.open}
        onClose={() => setTimeoutModal({ open: false, team: null })}
        onConfirm={() => handleTimeoutConfirm(timeoutModal.team)}
        team={timeoutModal.team}
        usedTimeouts={
          timeoutModal.team === 'local'
            ? match?.timeouts?.local || 0
            : match?.timeouts?.visitor || 0
        }
      />

      {/* Shield picker modal */}
      <ShieldPickerModal
        open={shieldPickerModal.open}
        onClose={() => setShieldPickerModal({ open: false, team: null })}
        onSelect={handleShieldSelected}
        title={`Seleccionar escudo - ${shieldPickerModal.team === 'local' ? 'Local' : 'Rival'}`}
      />

      {/* Expulsion modal (tarjeta roja) */}
      <ExpulsionModal
        open={expulsionModal.open}
        onClose={handleExpulsionClose}
        playerName={expulsionModal.playerName}
        team={expulsionModal.team}
        minute={expulsionModal.minute}
        onConfirm={handleExpulsionConfirm}
      />

      {/* Zone selector modal */}
      <CourtZoneSelector
        open={zoneModal.open}
        onClose={handleZoneSkip}
        onSelect={handleZoneSelected}
        eventType={zoneModal.eventType}
        playerName={zoneModal.playerName}
        minute={zoneModal.minute}
      />

      {/* Event note modal */}
      <EventNoteModal
        open={noteModal.open}
        onClose={handleCloseNoteModal}
        eventNote={noteModal.event?.notes}
        onSave={handleSaveNoteClick}
        onDelete={handleDeleteNoteClick}
      />

      <BottomNav active="tracker" />
    </div>
  );
}
