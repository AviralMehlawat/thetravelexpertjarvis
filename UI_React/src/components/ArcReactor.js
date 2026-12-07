import React from 'react';

export default function ArcReactor({ size = 220, active = false, listening = false }) {
  const s = size;
  const c = s / 2;

  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ filter: 'drop-shadow(0 0 18px rgba(0,212,255,0.6))' }}>
      {/* Outer slow ring */}
      <circle cx={c} cy={c} r={c - 6} fill="none" stroke="rgba(0,212,255,0.12)" strokeWidth="1" />
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'rotate-slow 18s linear infinite' }}>
        {[...Array(24)].map((_, i) => (
          <line
            key={i}
            x1={c} y1={8}
            x2={c} y2={18}
            stroke={i % 4 === 0 ? 'rgba(0,212,255,0.8)' : 'rgba(0,212,255,0.25)'}
            strokeWidth={i % 4 === 0 ? 2 : 1}
            style={{ transformOrigin: `${c}px ${c}px`, transform: `rotate(${i * 15}deg)` }}
          />
        ))}
      </g>

      {/* Mid counter-rotating ring */}
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'rotate-counter 10s linear infinite' }}>
        <circle cx={c} cy={c} r={c - 28} fill="none" stroke="rgba(0,212,255,0.3)" strokeWidth="1" strokeDasharray="4 8" />
        {[...Array(6)].map((_, i) => (
          <circle
            key={i}
            cx={c + (c - 28) * Math.cos((i * 60 * Math.PI) / 180)}
            cy={c + (c - 28) * Math.sin((i * 60 * Math.PI) / 180)}
            r={3}
            fill={active ? '#00d4ff' : 'rgba(0,212,255,0.4)'}
          />
        ))}
      </g>

      {/* Inner ring */}
      <circle cx={c} cy={c} r={c - 52} fill="none" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" />
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'rotate-slow 6s linear infinite' }}>
        {[0, 90, 180, 270].map((deg) => (
          <rect
            key={deg}
            x={c - 2} y={c - (c - 52)}
            width={4} height={12}
            fill="#00d4ff"
            style={{ transformOrigin: `${c}px ${c}px`, transform: `rotate(${deg}deg)` }}
          />
        ))}
      </g>

      {/* Core */}
      <circle cx={c} cy={c} r={c - 78} fill={`rgba(0,212,255,${active ? 0.15 : 0.06})`} stroke="rgba(0,212,255,0.6)" strokeWidth="1.5" />
      <circle
        cx={c} cy={c} r={listening ? c - 88 : c - 94}
        fill={listening ? 'rgba(0,212,255,0.3)' : 'rgba(0,212,255,0.08)'}
        style={{ transition: 'all 0.3s ease', animation: listening ? 'pulse-ring 1s ease-in-out infinite' : 'none' }}
      />
      <text x={c} y={c + 5} textAnchor="middle" fill="#00d4ff" fontSize="10" fontFamily="Orbitron" letterSpacing="2" opacity="0.8">
        JARVIS
      </text>
    </svg>
  );
}
