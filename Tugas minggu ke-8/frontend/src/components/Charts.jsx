import { useMemo } from 'react';

function pointsFor(values, width = 680, height = 220) {
  const data = values.length ? values : [0];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(1, max - min);
  return data.map((value, index) => ({
    x: data.length === 1 ? width / 2 : 26 + (index * (width - 52)) / (data.length - 1),
    y: height - 34 - ((value - min) / range) * (height - 76),
    value
  }));
}

export function WeightChart({ logs = [], target }) {
  const rows = logs.slice(-12);
  const chart = useMemo(() => pointsFor(rows.map(row => Number(row.weight))), [rows]);
  const values = rows.map(row => Number(row.weight));
  const min = Math.min(...values, Number(target || 0));
  const max = Math.max(...values, Number(target || 0));
  const low = Math.floor(min - 1);
  const high = Math.ceil(max + 1);
  const targetY = high === low ? 120 : 186 - ((Number(target || 0) - low) / (high - low)) * 150;
  const line = chart.map(p => `${p.x},${p.y}`).join(' ');
  if (!rows.length) return <div className="chart-empty">Belum ada data penimbangan untuk ditampilkan.</div>;
  return <div className="chart-wrap" role="img" aria-label={`Grafik perkembangan berat badan: ${rows.map(row => `${row.date}, ${row.weight} kilogram`).join('; ')}`}>
    <svg viewBox="0 0 680 230" className="line-chart" preserveAspectRatio="none">
      {[0, 1, 2, 3].map(i => <g key={i}><line x1="44" x2="654" y1={22 + i * 54} y2={22 + i * 54} className="chart-grid"/><text x="34" y={26 + i * 54} textAnchor="end" className="chart-axis">{(high - i * (high - low) / 3).toFixed(1)} kg</text></g>)}
      {target && <><line x1="44" x2="654" y1={targetY} y2={targetY} className="chart-target"/><text x="650" y={targetY - 7} textAnchor="end" className="chart-target-label">Target {Number(target).toFixed(1)} kg</text></>}
      {rows.length > 1 && <polyline points={line} className="chart-line"/>}
      {chart.map((p, index) => <g key={rows[index].id}><circle cx={p.x} cy={p.y} r="5.5" className="chart-point"/><text x={p.x} y={p.y - 13} textAnchor="middle" className="chart-value">{p.value.toFixed(1)}</text><text x={p.x} y="218" textAnchor="middle" className="chart-axis">{rows[index].date.slice(5)}</text></g>)}
    </svg>
  </div>;
}

export function CalorieChart({ logs = [], target = 2000 }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - index));
    const date = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    return { date, total: logs.filter(row => row.date === date).reduce((sum, row) => sum + Number(row.calories), 0) };
  });
  const max = Math.max(Number(target), ...days.map(day => day.total), 500);
  return <div className="bar-chart" role="img" aria-label={`Grafik kalori tujuh hari terakhir. Target harian ${target} kilokalori.`}>
    {days.map(day => <div className="bar-day" key={day.date}>
      <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(2, day.total / max * 100)}%` }}/></div>
      <span>{new Date(`${day.date}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short' })}</span>
      <small>{day.total || '—'}</small>
    </div>)}
  </div>;
}
