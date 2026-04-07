import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { db } from '../../services/firebase';
import { doc, collection, onSnapshot } from 'firebase/firestore';
import { Header } from '../layout/Header';
import { BottomNav } from '../layout/BottomNav';
import { Printer } from 'lucide-react';
import { calcStats } from '../../utils/stats';

export function MatchReport() {
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [events, setEvents] = useState([]);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const matchRef = doc(db, 'users', user.uid, 'matches', 'current');
    const eventsRef = collection(db, 'users', user.uid, 'matches', 'current', 'events');
    const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');

    const unsubs = [];

    unsubs.push(
      onSnapshot(matchRef, snap => {
        setMatch(snap.exists() ? snap.data() : null);
        setLoading(false);
      })
    );

    unsubs.push(
      onSnapshot(eventsRef, snap => {
        const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (a.minute ?? 0) - (b.minute ?? 0));
        setEvents(items);
      })
    );

    unsubs.push(
      onSnapshot(rosterRef, snap => {
        if (snap.exists()) {
          setRoster(snap.data().players || []);
        } else {
          setRoster([]);
        }
      })
    );

    return () => unsubs.forEach(u => u());
  }, [user]);

  if (loading) {
    return (
      <div className="pb-24 min-h-screen bg-slate-950">
        <Header title="ACTA" />
        <div className="p-4 text-center text-slate-400">Cargando...</div>
        <BottomNav active="report" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="pb-24 min-h-screen bg-slate-950">
        <Header title="ACTA" />
        <div className="p-4 text-center text-slate-400">
          No hay partido activo.
        </div>
        <BottomNav active="report" />
      </div>
    );
  }

  const playerNames = roster.map(p => p.name).filter(Boolean);
  const stats = calcStats(events, playerNames);

  const goals = events.filter(ev => ev.type === 'Gol');
  const cards = events.filter(ev =>
    ev.type === 'Tarjeta Amarilla' || ev.type === 'Tarjeta Roja'
  );

  const formatDate = (d) => {
    if (!d) return '-';
    if (d.toDate) d = d.toDate();
    if (typeof d === 'string') d = new Date(d);
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const localScore = match.localScore ?? 0;
  const rivalScore = match.visitorScore ?? 0;

  const thClass = 'border border-black px-2 py-1 text-left font-bold bg-gray-200';
  const tdClass = 'border border-black px-2 py-1';

  // Helper function to get heatmap color intensity
  const getHeatmapColor = (count) => {
    if (count === 0) return '#f3f4f6'; // gray-100
    if (count <= 2) return '#fef3c7'; // yellow-100
    if (count <= 5) return '#d1fae5'; // green-100
    return '#fee2e2'; // red-100
  };

  const getHeatmapTextColor = (count) => {
    if (count === 0) return '#9ca3af'; // gray-400
    if (count <= 2) return '#b45309'; // yellow-700
    if (count <= 5) return '#047857'; // green-700
    return '#7f1d1d'; // red-900
  };

  // Zone labels
  const zoneLabels = {
    '1': 'DEF-IZQ',
    '2': 'DEF-CEN',
    '3': 'DEF-DER',
    '4': 'ATQ-IZQ',
    '5': 'ATQ-CEN',
    '6': 'ATQ-DER',
  };

  return (
    <div className="pb-24 min-h-screen bg-slate-950 print:bg-white print:pb-0">
      <style>{`
        @media print {
          .page-break-before {
            page-break-before: always;
          }
        }
      `}</style>
      <div className="print:hidden">
        <Header title="RESUMEN" />
      </div>

      {/* Print button */}
      <div className="print:hidden p-4 flex justify-center">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors"
        >
          <Printer size={20} />
          Imprimir / PDF
        </button>
      </div>

      {/* Printable report area */}
      <div className="mx-auto max-w-3xl bg-white text-black p-6 print:p-4 print:max-w-none print:mx-0 font-mono text-sm leading-relaxed shadow-lg print:shadow-none">

        {/* Header */}
        <div className="text-center mb-6 border-b-2 border-black pb-4">
          <h1 className="text-2xl font-bold tracking-widest mb-1">RESUMEN DEL PARTIDO</h1>
          <p className="text-sm uppercase tracking-wider font-bold">
            {match.localTeam || 'LOCAL'} vs {match.rivalTeam || 'RIVAL'}
          </p>
          <p className="text-xs uppercase tracking-wider text-gray-600">Futbol Sala</p>
        </div>

        {/* Competition info */}
        <div className="mb-4 text-xs">
          <div className="flex justify-between flex-wrap gap-2">
            <span><strong>Competicion:</strong> {match.competition || '-'}</span>
            <span><strong>Jornada:</strong> {match.round || match.jornada || '-'}</span>
            <span><strong>Fecha:</strong> {formatDate(match.date)}</span>
          </div>
        </div>

        {/* Score */}
        <div className="border-2 border-black mb-6">
          <div className="flex items-center justify-center">
            <div className="flex-1 text-center py-4 border-r-2 border-black">
              <p className="text-xs uppercase font-bold mb-1">Local</p>
              <p className="text-base font-bold">{match.localTeam || 'Local'}</p>
            </div>
            <div className="px-6 py-4 text-center">
              <p className="text-3xl font-black tracking-wider">
                {localScore} - {rivalScore}
              </p>
            </div>
            <div className="flex-1 text-center py-4 border-l-2 border-black">
              <p className="text-xs uppercase font-bold mb-1">Visitante</p>
              <p className="text-base font-bold">{match.rivalTeam || 'Rival'}</p>
            </div>
          </div>
        </div>

        {/* Goals table with composition */}
        <div className="mb-6">
          <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1">Goles</h2>
          {goals.length === 0 ? (
            <p className="text-xs italic text-gray-600">Sin goles registrados.</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thClass} style={{ width: '10%' }}>Min</th>
                  <th className={thClass} style={{ width: '15%' }}>Equipo</th>
                  <th className={thClass} style={{ width: '20%' }}>Goleador</th>
                  <th className={thClass} style={{ width: '15%' }}>Asistencia</th>
                  <th className={thClass} style={{ width: '40%' }}>En Pista (Local)</th>
                </tr>
              </thead>
              <tbody>
                {goals.map((ev, i) => (
                  <tr key={ev.id || i}>
                    <td className={tdClass}>{ev.minute ?? '-'}'</td>
                    <td className={tdClass}>
                      {ev.team === 'local' ? (match.localTeam || 'Local') : (match.rivalTeam || 'Rival')}
                    </td>
                    <td className={tdClass}>{ev.player || '-'}</td>
                    <td className={tdClass}>
                      {ev.assist ? `${ev.assist}` : '-'}
                    </td>
                    <td className={tdClass} style={{ fontSize: '0.7rem' }}>
                      {ev.onCourtLocal && ev.onCourtLocal.length > 0
                        ? ev.onCourtLocal.map(p => `${p.dorsal}. ${p.name}`).join(', ')
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Cards table */}
        <div className="mb-6">
          <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1">Tarjetas</h2>
          {cards.length === 0 ? (
            <p className="text-xs italic text-gray-600">Sin tarjetas registradas.</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thClass} style={{ width: '15%' }}>Min</th>
                  <th className={thClass} style={{ width: '25%' }}>Equipo</th>
                  <th className={thClass} style={{ width: '30%' }}>Jugador</th>
                  <th className={thClass} style={{ width: '30%' }}>Tarjeta</th>
                </tr>
              </thead>
              <tbody>
                {cards.map((ev, i) => (
                  <tr key={ev.id || i}>
                    <td className={tdClass}>{ev.minute ?? '-'}'</td>
                    <td className={tdClass}>
                      {ev.team === 'local' ? (match.localTeam || 'Local') : (match.rivalTeam || 'Rival')}
                    </td>
                    <td className={tdClass}>{ev.player || '-'}</td>
                    <td className={tdClass}>
                      {ev.type === 'Tarjeta Amarilla' ? 'Amarilla' : 'Roja'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Individual stats table */}
        <div className="mb-6">
          <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1">
            Estadisticas Individuales (Local)
          </h2>
          {playerNames.length === 0 ? (
            <p className="text-xs italic text-gray-600">Sin jugadores en la plantilla.</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className={thClass}>Jugador</th>
                  <th className={`${thClass} text-center`}>G</th>
                  <th className={`${thClass} text-center`}>A</th>
                  <th className={`${thClass} text-center`}>GMP</th>
                  <th className={`${thClass} text-center`}>GRP</th>
                  <th className={`${thClass} text-center`}>FC</th>
                  <th className={`${thClass} text-center`}>FR</th>
                  <th className={`${thClass} text-center`}>TA</th>
                  <th className={`${thClass} text-center`}>TR</th>
                </tr>
              </thead>
              <tbody>
                {playerNames.map((name, i) => {
                  const s = stats[name];
                  return (
                    <tr key={i}>
                      <td className={tdClass}>{name}</td>
                      <td className={`${tdClass} text-center`}>{s.g}</td>
                      <td className={`${tdClass} text-center`}>{s.a}</td>
                      <td className={`${tdClass} text-center`}>{s.gmp}</td>
                      <td className={`${tdClass} text-center`}>{s.grp}</td>
                      <td className={`${tdClass} text-center`}>{s.fc}</td>
                      <td className={`${tdClass} text-center`}>{s.fr}</td>
                      <td className={`${tdClass} text-center`}>{s.ta}</td>
                      <td className={`${tdClass} text-center`}>{s.tr}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>


        {/* Per-player detailed pages (print only) */}
        {roster.filter(p => p.isCalled).map((player, playerIdx) => {
          const playerStats = stats[player.name] || {};
          const playerEvents = events.filter(ev =>
            ev.player === player.name || ev.assist === player.name || ev.receivedBy === player.name
          );

          return (
            <div
              key={playerIdx}
              className={`${playerIdx > 0 ? 'page-break-before' : ''} mt-12 pt-8 border-t-4 border-black`}
              style={{
                pageBreakBefore: playerIdx > 0 ? 'always' : 'auto',
                marginTop: playerIdx > 0 ? '0' : '3rem',
              }}
            >
              {/* Player header */}
              <div className="mb-6">
                <h2 className="text-2xl font-black mb-1">
                  {player.dorsal} {player.name}
                </h2>
                <p className="text-xs text-gray-600">
                  {player.position || 'Posición no especificada'}
                </p>
              </div>

              {/* Heatmap 3x2 grid */}
              <div className="mb-6">
                <h3 className="text-sm font-bold uppercase mb-3 border-b border-black pb-1">
                  Actividad por Zona
                </h3>
                <table className="w-full border-collapse mb-3">
                  <tbody>
                    {[
                      ['1', '2', '3'],
                      ['4', '5', '6'],
                    ].map((row, ridx) => (
                      <tr key={ridx}>
                        {row.map(zone => {
                          const zoneData = playerStats.byZone?.[zone];
                          const totalActions = zoneData ? (zoneData.g + zoneData.a + zoneData.fc) : 0;
                          const bgColor = getHeatmapColor(totalActions);
                          const textColor = getHeatmapTextColor(totalActions);

                          return (
                            <td
                              key={zone}
                              className="border border-gray-400 p-3 text-center"
                              style={{
                                backgroundColor: bgColor,
                                color: textColor,
                                width: '33.33%',
                                minHeight: '60px',
                              }}
                            >
                              <div className="text-xs font-bold mb-1">
                                {zoneLabels[zone]}
                              </div>
                              <div className="text-lg font-black">
                                {totalActions}
                              </div>
                              {zoneData && (
                                <div className="text-xs mt-1">
                                  ⚽{zoneData.g} 🎯{zoneData.a}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-gray-600 italic">
                  Leyenda: Intensidad de color indica número de acciones (0 = gris, 6+ = rojo)
                </p>
              </div>

              {/* Zone statistics table */}
              <div className="mb-6">
                <h3 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1">
                  Estadísticas por Zona
                </h3>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr>
                      <th className={thClass}>Zona</th>
                      <th className={`${thClass} text-center`}>G</th>
                      <th className={`${thClass} text-center`}>A</th>
                      <th className={`${thClass} text-center`}>GMP</th>
                      <th className={`${thClass} text-center`}>GRP</th>
                      <th className={`${thClass} text-center`}>FC</th>
                      <th className={`${thClass} text-center`}>FR</th>
                      <th className={`${thClass} text-center`}>TA</th>
                      <th className={`${thClass} text-center`}>TR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(zoneLabels).map(zone => {
                      const zoneData = playerStats.byZone?.[zone] || {
                        g: 0, a: 0, gmp: 0, grp: 0, fc: 0, fr: 0, ta: 0, tr: 0
                      };
                      return (
                        <tr key={zone}>
                          <td className={tdClass}>{zoneLabels[zone]}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.g}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.a}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.gmp}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.grp}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.fc}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.fr}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.ta}</td>
                          <td className={`${tdClass} text-center`}>{zoneData.tr}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Resumen general */}
              <div className="mb-6">
                <h3 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1">
                  Resumen General
                </h3>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.g}</p>
                    <p className="text-gray-600">Goles</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.a}</p>
                    <p className="text-gray-600">Asistencias</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.gmp}</p>
                    <p className="text-gray-600">Goles Metidos</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.grp}</p>
                    <p className="text-gray-600">Goles Recibidos</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.fc}</p>
                    <p className="text-gray-600">Faltas Com.</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.fr}</p>
                    <p className="text-gray-600">Faltas Rec.</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.ta}</p>
                    <p className="text-gray-600">Amarillas</p>
                  </div>
                  <div className="border border-black p-2 text-center">
                    <p className="font-bold text-lg">{playerStats.tr}</p>
                    <p className="text-gray-600">Rojas</p>
                  </div>
                </div>
              </div>

              {/* Eventos del jugador */}
              {playerEvents.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1">
                    Eventos en Partido
                  </h3>
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr>
                        <th className={thClass}>Min</th>
                        <th className={thClass}>Tipo</th>
                        <th className={thClass}>Detalles</th>
                        {events.some(e => e.notes) && (
                          <th className={thClass}>Notas</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {playerEvents.map((ev, idx) => (
                        <tr key={idx}>
                          <td className={tdClass}>{ev.minute}´</td>
                          <td className={tdClass}>
                            {ev.type === 'Gol' && '⚽ Gol'}
                            {ev.type === 'Falta' && '🛑 Falta'}
                            {ev.type === 'Tarjeta Amarilla' && '🟨 T. Amarilla'}
                            {ev.type === 'Tarjeta Roja' && '🟥 T. Roja'}
                            {ev.type === 'Tarjeta Banquillo' && '⚠️ T. Banquillo'}
                          </td>
                          <td className={tdClass}>
                            {ev.type === 'Gol' && ev.assist && `Asistencia: ${ev.assist}`}
                            {ev.player === player.name && ev.receivedBy && `Recibe: ${ev.receivedBy}`}
                            {ev.type === 'Tarjeta Amarilla' || ev.type === 'Tarjeta Roja' ? ev.detail : ''}
                            {ev.zone && ` (Zona ${ev.zone})`}
                          </td>
                          {events.some(e => e.notes) && (
                            <td className={tdClass}>
                              {ev.notes?.text && `"${ev.notes.text.substring(0, 50)}..."`}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}

      </div>

      <div className="print:hidden">
        <BottomNav active="report" />
      </div>
    </div>
  );
}
