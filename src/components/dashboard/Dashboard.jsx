import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { db } from '../../services/firebase';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { Header } from '../layout/Header';
import { BottomNav } from '../layout/BottomNav';
import { Card } from '../common/Card';
import { BarChart2, Trophy, Target } from 'lucide-react';
import { calcStats } from '../../utils/stats';

function SeasonRecord({ matches }) {
  const record = useMemo(() => {
    let w = 0, d = 0, l = 0, gf = 0, gc = 0;
    matches.forEach((m) => {
      const ls = m.localScore || 0;
      const vs = m.visitorScore || 0;
      gf += ls;
      gc += vs;
      if (ls > vs) w++;
      else if (ls === vs) d++;
      else l++;
    });
    return { w, d, l, gf, gc, pts: w * 3 + d };
  }, [matches]);

  const items = [
    { label: 'PJ', value: matches.length, color: 'text-white' },
    { label: 'V', value: record.w, color: 'text-green-400' },
    { label: 'E', value: record.d, color: 'text-yellow-400' },
    { label: 'D', value: record.l, color: 'text-red-400' },
    { label: 'GF', value: record.gf, color: 'text-blue-400' },
    { label: 'GC', value: record.gc, color: 'text-orange-400' },
    { label: 'Pts', value: record.pts, color: 'text-amber-400' },
  ];

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Trophy size={16} className="text-amber-500" />
        <h2 className="text-white font-semibold text-sm">Registro de temporada</h2>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {items.map((it) => (
          <div key={it.label}>
            <p className="text-[10px] text-slate-500 uppercase font-medium">{it.label}</p>
            <p className={`text-lg font-bold ${it.color}`}>{it.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function GoalsAnalysis({ matches }) {
  const goals = useMemo(() => {
    const allGoals = matches.flatMap((m) => {
      const matchGoals = (m.events || [])
        .filter(e => e.type === 'Gol' && e.team === 'local')
        .map(e => ({
          player: e.player,
          assist: e.assist,
          minute: e.minute,
          period: e.period,
          onCourtLocal: e.onCourtLocal || [],
          matchTeam: m.localTeam,
        }));
      return matchGoals;
    });
    return allGoals.sort((a, b) => parseInt(b.minute || 0) - parseInt(a.minute || 0));
  }, [matches]);

  if (goals.length === 0) {
    return null;
  }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Target size={16} className="text-green-400" />
        <h2 className="text-white font-semibold text-sm">Análisis de goles ({goals.length})</h2>
      </div>
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {goals.map((goal, i) => (
          <div key={i} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-sm">
            <div className="flex items-start justify-between mb-2">
              <span className="font-semibold text-green-400">⚽ {goal.player}</span>
              <span className="text-xs text-slate-500">{goal.minute}' {goal.period}</span>
            </div>
            {goal.assist && (
              <p className="text-xs text-blue-400 mb-2">🎯 Asistencia: {goal.assist}</p>
            )}
            {goal.onCourtLocal.length > 0 && (
              <div className="text-xs text-slate-400">
                <p className="font-semibold text-slate-300 mb-1">Pista:</p>
                <div className="flex flex-wrap gap-1">
                  {goal.onCourtLocal.map((player, idx) => (
                    <span
                      key={idx}
                      className="bg-blue-600/30 text-blue-300 px-1.5 py-0.5 rounded border border-blue-600/40"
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
    </Card>
  );
}

function PlayerStatsTable({ matches, rosterNames }) {
  const { rows } = useMemo(() => {
    const allEvents = matches.flatMap((m) => m.events || []);
    const allPlayers = new Set(rosterNames);

    // Also include players that appear in events but not in roster
    allEvents.forEach((ev) => {
      if (ev.team === 'local' && ev.player) allPlayers.add(ev.player);
      if (ev.team === 'local' && ev.assist) allPlayers.add(ev.assist);
      if (ev.team === 'rival' && ev.receivedBy) allPlayers.add(ev.receivedBy);
    });

    const stats = calcStats(allEvents, [...allPlayers]);

    const rows = Object.entries(stats)
      .filter(([, s]) => s.g || s.a || s.fc || s.fr || s.gmp || s.grp || s.ta || s.tr)
      .sort((a, b) => b[1].g - a[1].g || b[1].a - a[1].a)
      .map(([name, s]) => ({ name, ...s }));

    return { rows };
  }, [matches, rosterNames]);

  if (rows.length === 0) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart2 size={16} className="text-blue-400" />
          <h2 className="text-white font-semibold text-sm">Estadísticas de jugadores</h2>
        </div>
        <p className="text-slate-500 text-sm text-center py-4">
          Sin datos de jugadores todavía
        </p>
      </Card>
    );
  }

  const cols = [
    { key: 'g', label: 'G', color: 'text-green-400' },
    { key: 'a', label: 'A', color: 'text-blue-400' },
    { key: 'gmp', label: 'GMP', color: 'text-cyan-400' },
    { key: 'grp', label: 'GRP', color: 'text-purple-400' },
    { key: 'fc', label: 'FC', color: 'text-orange-400' },
    { key: 'fr', label: 'FR', color: 'text-yellow-400' },
    { key: 'ta', label: 'TA', color: 'text-yellow-400' },
    { key: 'tr', label: 'TR', color: 'text-red-400' },
  ];

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <BarChart2 size={16} className="text-blue-400" />
        <h2 className="text-white font-semibold text-sm">Estadísticas de jugadores</h2>
      </div>

      <div className="overflow-x-auto -mx-4 px-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left text-slate-400 font-medium py-2 pr-2">Jugador</th>
              {cols.map((c) => (
                <th
                  key={c.key}
                  className="text-center text-slate-400 font-medium py-2 px-1 w-10"
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-slate-800/50">
                <td className="text-white py-2 pr-2 truncate max-w-[140px]">{row.name}</td>
                {cols.map((c) => (
                  <td
                    key={c.key}
                    className={`text-center py-2 px-1 font-medium ${
                      row[c.key] > 0 ? c.color : 'text-slate-600'
                    }`}
                  >
                    {row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800">
        <p className="text-[10px] text-slate-500 leading-relaxed">
          G = Goles · A = Asistencias · GMP = Goles metidos en pista · GRP = Goles recibidos en pista · FC = Faltas cometidas · FR = Faltas recibidas · TA = Tarjetas amarillas · TR = Tarjetas rojas
        </p>
      </div>
    </Card>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [rosterNames, setRosterNames] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const archiveRef = collection(db, 'users', user.uid, 'archive');
    const unsub = onSnapshot(archiveRef, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMatches(data);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const rosterRef = doc(db, 'users', user.uid, 'roster', 'players');
    const unsub = onSnapshot(rosterRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const names = (data.list || data.players || []).map(
          (p) => (typeof p === 'string' ? p : p.name)
        );
        setRosterNames(names);
      }
    });

    return () => unsub();
  }, [user]);

  return (
    <div className="pb-24 min-h-screen bg-slate-950">
      <Header title="ESTADÍSTICAS" />

      <div className="p-4 max-w-2xl mx-auto space-y-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <BarChart2 size={48} strokeWidth={1.5} className="mb-4 text-slate-600" />
            <p className="text-lg font-medium">Sin estadísticas disponibles</p>
            <p className="text-sm mt-1">
              Archiva partidos para ver las estadísticas de temporada
            </p>
          </div>
        ) : (
          <>
            <SeasonRecord matches={matches} />
            <GoalsAnalysis matches={matches} />
            <PlayerStatsTable matches={matches} rosterNames={rosterNames} />
          </>
        )}
      </div>

      <BottomNav active="dashboard" />
    </div>
  );
}
