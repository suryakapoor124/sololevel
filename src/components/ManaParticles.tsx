import React from 'react';

interface ManaParticlesProps {
  mode: 'normal' | 'monarch' | 'penalty';
}

const PARTICLES = [
  { left: '6%', top: '88%', size: 4, delay: '0s', duration: '14s' },
  { left: '14%', top: '72%', size: 6, delay: '-3s', duration: '18s' },
  { left: '22%', top: '94%', size: 3, delay: '-7s', duration: '15s' },
  { left: '31%', top: '81%', size: 5, delay: '-2s', duration: '20s' },
  { left: '41%', top: '90%', size: 4, delay: '-11s', duration: '16s' },
  { left: '52%', top: '76%', size: 6, delay: '-5s', duration: '19s' },
  { left: '63%', top: '92%', size: 3, delay: '-9s', duration: '14s' },
  { left: '74%', top: '84%', size: 5, delay: '-1s', duration: '17s' },
  { left: '83%', top: '95%', size: 4, delay: '-6s', duration: '21s' },
  { left: '92%', top: '78%', size: 6, delay: '-12s', duration: '16s' },
  { left: '18%', top: '44%', size: 3, delay: '-4s', duration: '22s' },
  { left: '48%', top: '52%', size: 4, delay: '-8s', duration: '19s' },
  { left: '79%', top: '48%', size: 3, delay: '-10s', duration: '20s' },
  { left: '89%', top: '34%', size: 5, delay: '-2s', duration: '18s' },
];

export const ManaParticles: React.FC<ManaParticlesProps> = ({ mode }) => {
  const color =
    mode === 'penalty'
      ? 'rgba(255, 51, 75, 0.72)'
      : mode === 'monarch'
        ? 'rgba(192, 132, 252, 0.75)'
        : 'rgba(56, 189, 248, 0.72)';

  const glow =
    mode === 'penalty'
      ? '0 0 12px 3px rgba(255, 51, 75, 0.48)'
      : mode === 'monarch'
        ? '0 0 16px 4px rgba(168, 85, 247, 0.55)'
        : '0 0 12px 3px rgba(0, 212, 255, 0.45)';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="mana-particle absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: color,
            boxShadow: glow,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
};
