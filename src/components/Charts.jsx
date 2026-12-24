import React, { useState } from 'react';
import { formatDateWord } from '../context/AppContext';

const Tip = ({ x, y, text, width }) => {
  const w = text.length * 6.8 + 16;
  const left = Math.max(0, Math.min(width - w, x - w / 2));
  return (
    <g pointerEvents="none">
      <rect x={left} y={Math.max(0, y - 30)} width={w} height="22" rx="5" fill="#0F172A" />
      <text x={left + 8} y={Math.max(0, y - 30) + 15} fontSize="12" fill="#FFFFFF">{text}</text>
    </g>
  );
};

const hourLabel = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

export const BusyHoursChart = ({ hours }) => {
  const [active, setActive] = useState(null);
  const shown = Array.from({ length: 17 }, (_, i) => i + 5);
  const max = Math.max(1, ...shown.map(h => hours[h]));
  const W = 680, step = W / shown.length;
  return (
    <svg viewBox={`0 0 ${W} 190`} style={{ width: '100%', display: 'block' }} role="img" aria-label="Check-ins by hour">
      <line x1="0" x2={W} y1="165" y2="165" stroke="#CBD5E1" />
      {shown.map((h, i) => {
        const height = (hours[h] / max) * 125, x = i * step + 5, y = 165 - height;
        const text = `${hourLabel(h)}: ${hours[h]} check-ins`;
        return (
          <g key={h} tabIndex="0" aria-label={text} style={{ outline: 'none' }} onMouseEnter={() => setActive(h)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(h)} onBlur={() => setActive(null)}>
            <rect x={i * step} y="30" width={step} height="135" fill="transparent" />
            {height > 0 && <rect x={x} y={y} width={step - 10} height={height} rx="4" fill={active === h ? '#1D4ED8' : '#2563EB'} />}
            {i % 3 === 0 && <text x={x + (step - 10) / 2} y="183" fontSize="12" textAnchor="middle" fill="#64748B">{hourLabel(h)}</text>}
          </g>
        );
      })}
      {active != null && <Tip x={(active - 5) * step + step / 2} y={165 - (hours[active] / max) * 125} text={`${hourLabel(active)}: ${hours[active]} check-ins`} width={W} />}
    </svg>
  );
};

export const ProgressChart = ({ points, unit }) => {
  const [active, setActive] = useState(null);
  if (points.length < 2) return <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>Log this exercise with a weight or time twice to see progress.</p>;
  const W = 420, values = points.map(p => p.value), lo = Math.min(...values), hi = Math.max(...values);
  const x = (i) => 16 + (i * (W - 80)) / (points.length - 1);
  const y = (v) => 130 - (hi === lo ? 0.5 : (v - lo) / (hi - lo)) * 85;
  const last = points.length - 1;
  return (
    <svg viewBox={`0 0 ${W} 165`} style={{ width: '100%', display: 'block' }} role="img" aria-label="Best set over time">
      <polyline fill="none" stroke="#2563EB" strokeWidth="2" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
      {points.map((p, i) => (
        <g key={p.date} tabIndex="0" aria-label={`${formatDateWord(p.date)}: ${p.value} ${unit}`} style={{ outline: 'none' }} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
          <circle cx={x(i)} cy={y(p.value)} r="16" fill="transparent" />
          <circle cx={x(i)} cy={y(p.value)} r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      ))}
      <text x={x(last) + 10} y={y(points[last].value) + 4} fontSize="12" fill="#334155">{points[last].value} {unit}</text>
      <text x="8" y="158" fontSize="12" fill="#64748B">{formatDateWord(points[0].date)}</text>
      <text x={W - 56} y="158" fontSize="12" textAnchor="end" fill="#64748B">{formatDateWord(points[last].date)}</text>
      {active != null && <Tip x={x(active)} y={y(points[active].value) - 6} text={`${formatDateWord(points[active].date)}: ${points[active].value} ${unit}`} width={W} />}
    </svg>
  );
};
