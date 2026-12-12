import React from 'react';
import { Volume2 } from 'lucide-react';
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
  onReadAloud?: () => void;
  readAloudLabel?: string;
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
  onReadAloud,
  readAloudLabel,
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
            {(headerRight || onReadAloud) && (
              <div
                className={`flex shrink-0 items-center gap-2 ${
                  stackHeaderOnMobile ? 'self-start sm:self-auto' : ''
                }`}
              >
                {onReadAloud && (
                  <button
                    type="button"
                    aria-label={readAloudLabel || `Read ${header} aloud`}
                    title="Read aloud in anime System voice"
                    onClick={onReadAloud}
                    className={`flex min-h-[40px] min-w-[40px] items-center justify-center border bg-black/75 transition ${
                      danger
                        ? 'border-[#ff334b]/60 text-[#ff8a98] hover:border-[#ff334b] hover:bg-[#ff334b]/15'
                        : 'border-[var(--sys-border-inner)] text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)] hover:bg-[var(--sys-primary-faint)]'
                    }`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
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
