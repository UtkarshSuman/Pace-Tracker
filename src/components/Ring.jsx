export default function Ring({ percent, size = 104 }) {
  const stroke = 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  const center = size / 2;
  const gradId = `gradRing-${size}-${Math.round(percent)}-${Math.random().toString(36).slice(2, 7)}`;

  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 2 * Math.PI - Math.PI / 2;
    const x1 = center + Math.cos(angle) * (r + stroke / 2 + 3);
    const y1 = center + Math.sin(angle) * (r + stroke / 2 + 3);
    const x2 = center + Math.cos(angle) * (r + stroke / 2 + 6);
    const y2 = center + Math.sin(angle) * (r + stroke / 2 + 6);
    ticks.push(
      <line
        key={i}
        x1={x1.toFixed(2)}
        y1={y1.toFixed(2)}
        x2={x2.toFixed(2)}
        y2={y2.toFixed(2)}
        stroke="var(--ring-track)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    );
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {ticks}
      <circle cx={center} cy={center} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
      <circle
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${center} ${center})`}
        style={{ transition: 'stroke-dashoffset .4s ease' }}
      />
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--primary-light)" />
          <stop offset="100%" stopColor="var(--primary-dark)" />
        </linearGradient>
      </defs>
      <text x={center} y={center - 3} textAnchor="middle" fontFamily="Sora,sans-serif" fontWeight="800" fontSize={size * 0.2} fill="var(--ink)">
        {Math.round(percent)}%
      </text>
      <text x={center} y={center + 16} textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="10" fill="var(--muted)">
        done
      </text>
    </svg>
  );
}
