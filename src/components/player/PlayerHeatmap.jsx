import clsx from 'clsx';

export function PlayerHeatmap({ byZone }) {
  if (!byZone) return null;

  // Calculate max value for color scaling
  const allValues = Object.values(byZone).flatMap(z => [z.g || 0, z.a || 0, z.fc || 0]);
  const maxValue = Math.max(...allValues, 1);

  // Get color intensity based on value
  const getIntensity = (value) => {
    if (!value) return 0;
    return Math.min(1, value / maxValue);
  };

  // Zone labels
  const zoneLabels = {
    1: 'DEF-IZQ',
    2: 'DEF-CENTRO',
    3: 'DEF-DER',
    4: 'ATQ-IZQ',
    5: 'ATQ-CENTRO',
    6: 'ATQ-DER'
  };

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-bold uppercase text-slate-400">🗺️ Mapa de Calor por Zona</h3>

      {/* Heatmap grid */}
      <div className="grid grid-cols-3 grid-rows-2 gap-1 bg-slate-900 p-3 rounded-lg border border-slate-700">
        {[1, 2, 3, 4, 5, 6].map((zone) => {
          const stats = byZone[zone];
          const totalActions = (stats?.g || 0) + (stats?.a || 0) + (stats?.fc || 0) + (stats?.gmp || 0);
          const intensity = getIntensity(totalActions);

          return (
            <div
              key={zone}
              className="relative p-2 rounded text-center text-xs transition-all"
              style={{
                backgroundColor: intensity > 0
                  ? `rgba(34, 197, 94, ${0.1 + intensity * 0.6})`
                  : 'rgba(15, 23, 42, 0.5)',
                border: intensity > 0.5
                  ? '1px solid rgb(34, 197, 94)'
                  : '1px solid rgba(100, 116, 139, 0.3)'
              }}
            >
              <div className="font-bold text-slate-300 mb-1">{zoneLabels[zone]}</div>
              <div className="text-[10px] space-y-0.5">
                {stats?.g > 0 && <div className="text-green-400">⚽ {stats.g}</div>}
                {stats?.a > 0 && <div className="text-blue-400">🎯 {stats.a}</div>}
                {stats?.fc > 0 && <div className="text-orange-400">⚠️ {stats.fc}</div>}
              </div>
              {totalActions > 0 && (
                <div className="text-[9px] text-slate-500 mt-1">
                  Total: {totalActions}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Intensity legend */}
      <div className="text-[10px] text-slate-500 space-y-1">
        <div>🟢 Verde intenso = Muchas acciones en esa zona</div>
        <div>⚪ Gris = Pocas o ninguna acción</div>
      </div>
    </div>
  );
}
