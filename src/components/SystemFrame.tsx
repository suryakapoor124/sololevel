import React from 'react';
import { SystemExclamationEmblem } from './GateRankBadge';

interface SystemFrameProps {
  header: string;
  subtitle?: string;
  showEmblem?: boolean;
  danger?: boolean;
  compact?: boolean;
  className?: string;
  headerRight?: React.ReactNode;
  stackHeaderOnMobile?: boolean;
  children: React.ReactNode;
}

export const SystemFrame: React.FC<SystemFrameProps> = ({
  header,
  subtitle,
  showEmblem = true,
  danger = false,
  compact = false,
  className = '',
  headerRight,
  stackHeaderOnMobile = false,
  children,
}) => {
  const bracketColor = danger ? 'border-[#ff334b]' : 'border-[var(--sys-primary-bright)]';
  const laserGradient = danger
    ? 'from-transparent via-[#ff334b] to-transparent'
    : 'from-transparent via-[var(--sys-primary)] to-transparent';

  return (
    <section
      className={`animate-system-unfold system-window-surface relative w-full ${
        danger ? 'penalty-pulse' : ''
      } ${className}`}
    >
      {/* Top & bottom glowing horizontal laser unfold beams */}
      <div
        aria-hidden="true"
        className={`animate-laser-bar pointer-events-none absolute -top-[1px] left-0 right-0 h-[2px] bg-gradient-to-r ${laserGradient}`}
      />
      <div
        aria-hidden="true"
        className={`animate-laser-bar pointer-events-none absolute -bottom-[1px] left-0 right-0 h-[2px] bg-gradient-to-r ${laserGradient}`}
      />

      {/* Inner double-lined hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] border"
        style={{ borderColor: danger ? 'rgba(255, 51, 75, 0.34)' : 'var(--sys-border-inner)' }}
      />

      {/* Sharp angled geometric corner brackets */}
      <span aria-hidden="true" className={`pointer-events-none absolute -left-[2px] -top-[2px] h-4 w-4 border-l-2 border-t-2 ${bracketColor}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute -right-[2px] -top-[2px] h-4 w-4 border-r-2 border-t-2 ${bracketColor}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute -bottom-[2px] -left-[2px] h-4 w-4 border-b-2 border-l-2 ${bracketColor}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute -bottom-[2px] -right-[2px] h-4 w-4 border-b-2 border-r-2 ${bracketColor}`} />

      {/* Content */}
      <div className={`relative z-10 ${compact ? 'p-4 sm:p-5' : 'p-4 sm:p-6'}`}>
        {/* System Header Band */}
        <div className="mb-5 border-b pb-4" style={{ borderColor: danger ? 'rgba(255,51,75,0.35)' : 'var(--sys-border-inner)' }}>
          <div
            className={
              stackHeaderOnMobile
                ? 'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'
                : 'flex items-start justify-between gap-3'
            }
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {showEmblem && <SystemExclamationEmblem danger={danger} size={compact ? 'sm' : 'md'} />}
              <div className="min-w-0">
                <h2
                  className={`font-display text-base font-bold tracking-[0.16em] uppercase sm:text-xl sm:tracking-[0.22em] ${
                    danger ? 'text-[#ff8a98] system-danger-glow' : 'text-[var(--sys-text)] system-text-glow'
                  }`}
                >
                  {header}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs tracking-wide text-[var(--sys-text-muted)] sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {headerRight && (
              <div className={stackHeaderOnMobile ? 'shrink-0 self-start sm:self-auto' : 'shrink-0'}>
                {headerRight}
              </div>
            )}
          </div>
        </div>

        {children}
      </div>
    </section>
  );
};
