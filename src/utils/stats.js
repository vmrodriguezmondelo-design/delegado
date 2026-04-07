/**
 * Calculate player statistics from events array
 * @param {Array} events - Array of match events
 * @param {Array} playerNames - Array of player names to initialize stats for
 * @returns {Object} Stats object with player data: { playerName: { g, a, fc, fr, gmp, grp, ta, tr, byZone } }
 */
export const calcStats = (events, playerNames) => {
  const stats = {};

  // Initialize stats for all players
  playerNames.forEach(n => {
    stats[n] = {
      g: 0,
      a: 0,
      fc: 0,
      fr: 0,
      gmp: 0,
      grp: 0,
      ta: 0,
      tr: 0,
      byZone: {}  // { zone: { g, a, fc, fr, gmp, grp } }
    };
  });

  // Initialize zone stats for each player (zones 1-6)
  playerNames.forEach(n => {
    for (let zone = 1; zone <= 6; zone++) {
      stats[n].byZone[zone] = { g: 0, a: 0, fc: 0, fr: 0, gmp: 0, grp: 0 };
    }
  });

  // Process events
  events.forEach(ev => {
    const zone = ev.zone ? String(ev.zone) : null;

    // Local team events
    if (ev.team === 'local') {
      if (stats[ev.player]) {
        if (ev.type === 'Gol') {
          stats[ev.player].g++;
          if (zone) stats[ev.player].byZone[zone].g++;
        }
        if (ev.type === 'Falta') {
          stats[ev.player].fc++;
          if (zone) stats[ev.player].byZone[zone].fc++;
        }
        if (ev.type === 'Tarjeta Amarilla') {
          stats[ev.player].ta++;
          if (zone) stats[ev.player].byZone[zone].ta = (stats[ev.player].byZone[zone].ta || 0) + 1;
        }
        if (ev.type === 'Tarjeta Roja' && ev.detail !== 'Doble amarilla automática') {
          stats[ev.player].tr++;
          if (zone) stats[ev.player].byZone[zone].tr = (stats[ev.player].byZone[zone].tr || 0) + 1;
        }
      }
      if (ev.assist && stats[ev.assist]) {
        stats[ev.assist].a++;
        if (zone) stats[ev.assist].byZone[zone].a++;
      }

      // Count GMP: Goals for local team when this player was on court
      if (ev.type === 'Gol' && ev.onCourtLocal) {
        ev.onCourtLocal.forEach(courtPlayer => {
          if (stats[courtPlayer.name]) {
            stats[courtPlayer.name].gmp++;
            if (zone) stats[courtPlayer.name].byZone[zone].gmp++;
          }
        });
      }
    }

    // Rival team events
    if (ev.team === 'rival') {
      if (ev.type === 'Falta' && ev.receivedBy && stats[ev.receivedBy]) {
        stats[ev.receivedBy].fr++;
        if (zone) stats[ev.receivedBy].byZone[zone].fr++;
      }

      // Count GRP: Goals for rival team when local players were on court
      if (ev.type === 'Gol' && ev.onCourtLocal) {
        ev.onCourtLocal.forEach(courtPlayer => {
          if (stats[courtPlayer.name]) {
            stats[courtPlayer.name].grp++;
            if (zone) stats[courtPlayer.name].byZone[zone].grp++;
          }
        });
      }
    }
  });

  return stats;
};

/**
 * Generate a narrative summary of the match
 * @param {Object} match - Match object with score, teams, period, etc
 * @param {Array} events - Array of match events
 * @param {Array} roster - Player roster
 * @param {Object} stats - Calculated stats from calcStats()
 * @returns {Object} Narrative object with match summary and player descriptions
 */
export const generateMatchNarrative = (match, events, roster, stats) => {
  if (!match || !events || !roster || !stats) {
    return {
      summary: 'Partido sin datos suficientes para generar narrativa.',
      byPlayer: {},
      timeline: [],
    };
  }

  const localScore = match.localScore || 0;
  const visitorScore = match.visitorScore || 0;
  const localTeam = match.localTeam || 'LOCAL';
  const rivalTeam = match.rivalTeam || 'RIVAL';

  // Generate overall match summary
  let matchSummary = '';
  if (events.length === 0) {
    matchSummary = `${localTeam} vs ${rivalTeam}: Partido sin eventos registrados.`;
  } else {
    // Determine result
    let result = '';
    if (localScore > visitorScore) {
      result = `${localTeam} se impuso ${localScore}-${visitorScore}`;
    } else if (visitorScore > localScore) {
      result = `${rivalTeam} se impuso ${visitorScore}-${localScore}`;
    } else {
      result = `Empate ${localScore}-${visitorScore} entre ${localTeam} y ${rivalTeam}`;
    }

    // Get key scorers
    const goalScorers = events
      .filter(e => e.type === 'Gol' && e.team === 'local')
      .map(e => e.player);
    const scorerCounts = {};
    goalScorers.forEach(name => {
      scorerCounts[name] = (scorerCounts[name] || 0) + 1;
    });

    let scorerText = '';
    if (Object.keys(scorerCounts).length > 0) {
      const topScorers = Object.entries(scorerCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([name, count]) => `${name} (${count})`)
        .join(', ');
      scorerText = ` Goleadores: ${topScorers}.`;
    }

    // Check for expulsions
    let expulsionText = '';
    const expulsions = events.filter(e => e.type === 'Tarjeta Roja');
    if (expulsions.length > 0) {
      expulsionText = ` Se registraron ${expulsions.length} expulsión(es).`;
    }

    matchSummary = `${result}.${scorerText}${expulsionText}`;
  }

  // Generate player narratives
  const byPlayer = {};
  roster.filter(p => p.isCalled).forEach(player => {
    const playerStats = stats[player.name];
    if (playerStats) {
      const perf = classifyPerformance(playerStats);
      byPlayer[player.name] = generatePlayerNarrative(player, playerStats, perf);
    }
  });

  // Generate timeline
  const timeline = events.slice(0, 5).map(ev => {
    const emoji = getEventEmoji(ev.type);
    const teamLabel = ev.team === 'local' ? localTeam : rivalTeam;
    return `${emoji} MIN ${ev.minute}': ${ev.player} (${teamLabel})${ev.assist ? ` - Asistencia: ${ev.assist}` : ''}`;
  });

  return {
    summary: matchSummary,
    byPlayer,
    timeline,
  };
};

/**
 * Classify player performance based on stats
 * @param {Object} stats - Player stats object
 * @returns {string} Performance level: 'excellent' | 'good' | 'regular' | 'poor'
 */
function classifyPerformance(stats) {
  const totalActions = (stats.g || 0) + (stats.a || 0) + (stats.fc || 0);
  const hasExpulsion = (stats.tr || 0) > 0;
  const hasMultipleCards = (stats.ta || 0) >= 2;

  if (hasExpulsion) return 'poor';
  if ((stats.g || 0) >= 2 && (stats.a || 0) >= 1) return 'excellent';
  if ((stats.g || 0) >= 1 || (stats.a || 0) >= 1) return 'good';
  if (totalActions >= 2) return 'regular';
  if (hasMultipleCards) return 'poor';
  return 'regular';
}

/**
 * Generate a narrative description for a single player
 * @param {Object} player - Player object with name, position
 * @param {Object} stats - Player stats
 * @param {string} performance - Performance classification
 * @returns {string} Narrative text
 */
function generatePlayerNarrative(player, stats, performance) {
  const goals = stats.g || 0;
  const assists = stats.a || 0;
  const fouls = stats.fc || 0;
  const reds = stats.tr || 0;
  const yellows = stats.ta || 0;

  if (reds > 0) {
    return `${player.name} fue expulsado del encuentro.`;
  }

  const templates = {
    excellent: `${player.name} fue determinante con ${goals} gol${goals !== 1 ? 'es' : ''} y ${assists} asistencia${assists !== 1 ? 's' : ''}.`,
    good: `${player.name} tuvo una buena actuación, marcando ${goals} tanto${goals !== 1 ? 's' : ''} y participando activamente en el juego.`,
    regular: `${player.name} cumplió su rol en el partido, contribuyendo en defensa con ${fouls} falta${fouls !== 1 ? 's' : ''}.`,
    poor: `${player.name} tuvo dificultades en el partido${yellows >= 2 ? ', recibiendo tarjetas' : ''}.`,
  };

  let narrative = templates[performance] || templates.regular;

  if (yellows >= 2 && performance !== 'poor') {
    narrative += ` Recibió 2 tarjetas amarillas.`;
  }

  return narrative;
}

/**
 * Get emoji for event type
 */
function getEventEmoji(type) {
  const emojis = {
    'Gol': '⚽',
    'Falta': '🛑',
    'Tarjeta Amarilla': '🟨',
    'Tarjeta Roja': '🟥',
    'Timeout': '⏱️',
    'Tarjeta Banquillo': '⚠️',
  };
  return emojis[type] || '📝';
}
