import React, { useCallback, useEffect, useState } from 'react';
import { Check, Play, Shield, Square } from 'lucide-react';
import type { PenaltyState } from '../game/types';
import { formatCountdownHHMMSS } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { systemVoice } from '../utils/voiceEngine';
import { SystemFrame } from './SystemFrame';

interface PenaltyQuestScreenProps {
  penalty: PenaltyState;
  immunityPotions: number;
  autoNarrate?: boolean;
  onUpdatePenalty: (patch: Partial<PenaltyState>) => void;
  onEscapePenalty: (usedPotion?: boolean) => void;
}

export const PenaltyQuestScreen: React.FC<PenaltyQuestScreenProps> = ({
  penalty,
  immunityPotions,
  autoNarrate = false,
  onUpdatePenalty,
  onEscapePenalty,
}) => {
  const [running, setRunning] = useState(false);

  const readPenaltyAloud = useCallback(
    (force = true) => {
      const doneCount =
        (penalty.marchCompleted ? 1 : 0) +
        (penalty.wallSitCompleted ? 1 : 0) +
        (penalty.squatsCompleted ? 1 : 0);
      const minsLeft = Math.ceil(penalty.remainingSeconds / 60);
      const script = `Warning. Penalty Quest, Survive. ${penalty.reason || 'You have failed to complete the daily quest.'} All normal System windows are locked. Complete the ${minsLeft} minute survival timer, or finish all 3 emergency drills. ${doneCount} of 3 drills complete.`;
      systemVoice.speak(script, { tone: 'warning', force });
    },
    [penalty.marchCompleted, penalty.wallSitCompleted, penalty.squatsCompleted, penalty.remainingSeconds, penalty.reason]
  );

  useEffect(() => {
    systemAudio.playWarningPulse();
    if (autoNarrate) {
      readPenaltyAloud(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running || penalty.remainingSeconds <= 0) return;
    const id = window.setInterval(() => {
      onUpdatePenalty({
        remainingSeconds: Math.max(0, penalty.remainingSeconds - 1),
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, penalty.remainingSeconds, onUpdatePenalty]);

  const allDrillsDone = penalty.marchCompleted && penalty.wallSitCompleted && penalty.squatsCompleted;
  const timerDone = penalty.remainingSeconds <= 0;
  const canEscape = timerDone || allDrillsDone;

  return (
    <div
      data-system-theme="penalty"
      className="relative z-10 flex min-h-screen w-full items-center justify-center bg-black px-4 py-8"
    >
      <div className="w-full max-w-2xl">
        <SystemFrame
          header="[ PENALTY QUEST: SURVIVE ]"
          subtitle="All normal System windows are locked until survival protocol is cleared"
          danger
          onReadAloud={() => readPenaltyAloud(true)}
          readAloudLabel="Read Penalty Quest warning aloud"
          className="penalty-glitch"
        >
          <div className="space-y-5">
            <div className="border border-[#ff334b]/60 bg-[#ff334b]/10 p-4">
              <p className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[#ff9aa6] system-danger-glow">
                PENALTY TRIGGERED: {penalty.reason || 'Daily Quest failed before midnight.'}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#e598a2]">
                Survive the Penalty Zone by completing the survival timer (5 or 10 minutes) or checking off all three emergency conditioning drills below.
              </p>
            </div>

            {/* Survival Timer */}
            <div className="system-subpanel p-5 text-center">
              <div className="font-display text-xs tracking-[0.2em] uppercase text-[#e598a2]">
                Survival Time Remaining
              </div>
              <div className="font-mono-num my-2 text-4xl font-bold tracking-[0.16em] text-[#ff5a6e] system-danger-glow sm:text-5xl">
                {formatCountdownHHMMSS(penalty.remainingSeconds)}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playWarningPulse();
                    setRunning((r) => !r);
                  }}
                  className="font-display inline-flex min-h-[44px] items-center gap-2 border border-[#ff334b] bg-[#ff334b]/20 px-5 py-2 text-xs font-bold tracking-[0.18em] uppercase text-[#ffd4da] transition hover:bg-[#ff334b]/35"
                >
                  {running ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{running ? 'Pause Survival Timer' : 'Start Survival Timer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    onUpdatePenalty({ durationSeconds: 300, remainingSeconds: 300 });
                  }}
                  className="font-mono-num min-h-[44px] border border-[#ff334b]/40 bg-black/70 px-3.5 py-2 text-xs text-[#e598a2] hover:border-[#ff334b]"
                >
                  5 Min Mode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    onUpdatePenalty({ durationSeconds: 600, remainingSeconds: 600 });
                  }}
                  className="font-mono-num min-h-[44px] border border-[#ff334b]/40 bg-black/70 px-3.5 py-2 text-xs text-[#e598a2] hover:border-[#ff334b]"
                >
                  10 Min Mode
                </button>
              </div>
            </div>

            {/* Survival Drills */}
            <div className="space-y-2.5">
              <div className="font-display text-xs font-bold tracking-[0.18em] uppercase text-[#ff8a98]">
                Penalty Survival Drills (Complete all 3 or finish timer)
              </div>

              {[
                {
                  key: 'marchCompleted' as const,
                  title: 'Marching in Place (3 Minutes)',
                  desc: 'Steady high-knee marching to wake circulation.',
                  checked: penalty.marchCompleted,
                },
                {
                  key: 'wallSitCompleted' as const,
                  title: 'Wall Sit Hold (45 Seconds)',
                  desc: 'Back flat against wall, thighs engaged.',
                  checked: penalty.wallSitCompleted,
                },
                {
                  key: 'squatsCompleted' as const,
                  title: 'Penalty Squats (15 Reps)',
                  desc: 'Controlled bodyweight squats to unlock normal interface.',
                  checked: penalty.squatsCompleted,
                },
              ].map((drill) => (
                <button
                  key={drill.key}
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(0.85);
                    onUpdatePenalty({ [drill.key]: !drill.checked });
                  }}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-3 border p-3.5 text-left transition ${
                    drill.checked
                      ? 'border-[#ff8a98] bg-[#ff334b]/20 text-[#fff0f2]'
                      : 'border-[#ff334b]/35 bg-black/75 text-[#e598a2] hover:border-[#ff334b]'
                  }`}
                >
                  <div>
                    <div className="font-display text-sm font-semibold tracking-wider">{drill.title}</div>
                    <div className="text-xs opacity-80">{drill.desc}</div>
                  </div>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center border ${
                      drill.checked ? 'border-[#ff8a98] bg-[#ff334b] text-black' : 'border-[#ff334b]/50'
                    }`}
                  >
                    {drill.checked && <Check className="h-4 w-4" />}
                  </span>
                </button>
              ))}
            </div>

            {/* Escape Controls */}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                disabled={!canEscape}
                onClick={() => {
                  systemAudio.playLevelUp();
                  onEscapePenalty(false);
                }}
                className="font-display min-h-[48px] flex-1 border border-[#ff334b] bg-[#ff334b]/25 px-5 py-3 text-sm font-bold tracking-[0.2em] uppercase text-[#fff0f2] transition hover:bg-[#ff334b]/45 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {canEscape ? 'Escape Penalty Zone (+1 VIT)' : 'Complete Timer or All 3 Drills'}
              </button>

              {immunityPotions > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(1.25);
                    onEscapePenalty(true);
                  }}
                  className="font-display inline-flex min-h-[48px] items-center justify-center gap-2 border border-cyan-400/70 bg-cyan-950/50 px-4 py-3 text-xs font-bold tracking-[0.14em] uppercase text-cyan-200 transition hover:bg-cyan-900/60"
                >
                  <Shield className="h-4 w-4" />
                  <span>Use Immunity Potion ({immunityPotions})</span>
                </button>
              )}
            </div>
          </div>
        </SystemFrame>
      </div>
    </div>
  );
};
