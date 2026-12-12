import React from 'react';
import type { GateRankId } from '../game/types';

interface GateRankBadgeProps {
  rank: GateRankId | 'B';
  size?: 'sm' | 'md' | 'lg';
  locked?: boolean;
}

const RANK_COLORS: Record<GateRankId | 'B', { stroke: string; fill: string; text: string }> = {
  E: { stroke: '#38bdf8', fill: 'rgba(56, 189, 248, 0.14)', text: '#bae6fd' },
  D: { stroke: '#22d3ee', fill: 'rgba(34, 211, 238, 0.16)', text: '#a5f3fc' },
  C: { stroke: '#60a5fa', fill: 'rgba(96, 165, 250, 0.18)', text: '#dbeafe' },
  B: { stroke: '#818cf8', fill: 'rgba(129, 140, 248, 0.18)', text: '#e0e7ff' },
  A: { stroke: '#ff3b52', fill: 'rgba(255, 59, 82, 0.2)', text: '#fecdd3' },
  S: { stroke: '#c084fc', fill: 'rgba(192, 132, 252, 0.24)', text: '#f3e8ff' },
};

export const GateRankBadge: React.FC<GateRankBadgeProps> = ({ rank, size = 'md', locked = false }) => {
  const dims = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-2xl' : 'w-10 h-10 text-base';
  const palette = locked
    ? { stroke: '#475569', fill: 'rgba(30, 41, 59, 0.45)', text: '#64748b' }
    : RANK_COLORS[rank];

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${dims}`} aria-label={`${rank}-Rank Gate`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <polygon
          points="32,3 59,18 59,46 32,61 5,46 5,18"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.4"
        />
        <polygon
          points="32,9 53,21 53,43 32,55 11,43 11,21"
          fill="none"
          stroke={palette.stroke}
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </svg>
      <span
        className="font-display relative z-10 font-bold tracking-wider"
        style={{ color: palette.text, textShadow: locked ? 'none' : `0 0 10px ${palette.stroke}` }}
      >
        {rank}
      </span>
    </div>
  );
};

export const SystemExclamationEmblem: React.FC<{ danger?: boolean; size?: 'sm' | 'md' }> = ({
  danger = false,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-12 w-12';
  const strokeColor = danger ? '#ff334b' : 'var(--sys-primary)';
  const textColor = danger ? '#ffd4da' : 'var(--sys-primary-bright)';

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${dim}`} aria-hidden="true">
      <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_0_10px_var(--sys-glow-strong)]">
        <circle cx="32" cy="32" r="27" fill="rgba(0,0,0,0.65)" stroke={strokeColor} strokeWidth="2.2" />
        <polygon
          points="32,7 57,32 32,57 7,32"
          fill="none"
          stroke={strokeColor}
          strokeOpacity="0.65"
          strokeWidth="1.4"
        />
        <rect x="29.5" y="17" width="5" height="19" fill={textColor} />
        <rect x="29.5" y="41" width="5" height="6" fill={strokeColor} />
      </svg>
    </div>
  );
};

export const AriseSigil: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <polygon
      points="32,4 58,32 32,60 6,32"
      fill="rgba(88, 28, 135, 0.35)"
      stroke="#c084fc"
      strokeWidth="2.2"
    />
    <polygon
      points="32,12 50,32 32,52 14,32"
      fill="none"
      stroke="#e9d5ff"
      strokeOpacity="0.7"
      strokeWidth="1.2"
    />
    <path
      d="M32 16 L38 30 L32 48 L26 30 Z"
      fill="#c084fc"
      fillOpacity="0.85"
    />
  </svg>
);
