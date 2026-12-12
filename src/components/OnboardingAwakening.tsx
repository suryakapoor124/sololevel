import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { GateRankId } from '../game/types';
import { GATE_RANKS } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { systemVoice } from '../utils/voiceEngine';
import { GateRankBadge } from './GateRankBadge';
import { SystemFrame } from './SystemFrame';

interface OnboardingAwakeningProps {
  onComplete: (config: {
    name: string;
    startWeightKg: number;
    goalWeightKg: number;
    rank: GateRankId;
  }) => void;
}

export const OnboardingAwakening: React.FC<OnboardingAwakeningProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'prompt' | 'decline_warning' | 'calibrate'>('prompt');
  const [countdown, setCountdown] = useState(3);

  const [name, setName] = useState('JIN-WOO');
  const [startWeight, setStartWeight] = useState('80');
  const [goalWeight, setGoalWeight] = useState('70');
  const [rank, setRank] = useState<GateRankId>('E');
  const [error, setError] = useState('');

  useEffect(() => {
    if (phase !== 'decline_warning') return;
    systemAudio.playWarningPulse();
    if (countdown <= 0) {
      setPhase('calibrate');
      systemAudio.playChime(1.1);
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [phase, countdown]);

  const handleAccept = () => {
    systemAudio.playChime(1.15);
    systemVoice.speak('Player qualification accepted. Calibrating your System profile.', { withAura: false });
    setPhase('calibrate');
  };

  const handleDecline = () => {
    setCountdown(3);
    setPhase('decline_warning');
    systemVoice.speak(
      'Warning. Declining will leave your current state unchanged forever. Force-accepting in three, two, one.',
      { tone: 'warning', withAura: false }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const wStart = Number(startWeight);
    const wGoal = Number(goalWeight);

    if (!cleanName) {
      setError('Enter your Player Name to initialize the System.');
      return;
    }
    if (!Number.isFinite(wStart) || wStart < 40 || wStart > 220) {
      setError('Current weight must be between 40 and 220 kg.');
      return;
    }
    if (!Number.isFinite(wGoal) || wGoal < 40 || wGoal >= wStart) {
      setError('Goal weight must be lower than your current weight.');
      return;
    }

    systemAudio.playLevelUp();
    onComplete({
      name: cleanName.toUpperCase(),
      startWeightKg: Math.round(wStart * 10) / 10,
      goalWeightKg: Math.round(wGoal * 10) / 10,
      rank,
    });
  };

  return (
    <div
      data-system-theme={phase === 'decline_warning' ? 'penalty' : 'normal'}
      className="relative z-10 flex min-h-screen w-full items-center justify-center bg-black px-4 py-8"
    >
      <div className="w-full max-w-xl">
        {phase === 'prompt' && (
          <SystemFrame header="[ ! ] NOTIFICATION" subtitle="System Awakening Protocol">
            <div className="space-y-6 py-3 text-center">
              <p className="font-display mx-auto max-w-md text-xl leading-relaxed tracking-wide text-[var(--sys-text)] [text-wrap:balance] sm:text-2xl">
                You have acquired the qualifications to be a{' '}
                <span className="font-bold text-[var(--sys-primary-bright)] system-text-glow">Player</span>.
              </p>
              <p className="font-display text-lg font-semibold tracking-[0.12em] text-[var(--sys-primary-bright)]">
                Will you accept?
              </p>

              <p className="mx-auto max-w-md text-sm text-[var(--sys-text-muted)]">
                100% offline console mode. Calibrated for zero-friction consistency, exam stress, and steady weight loss.
              </p>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    systemVoice.speak(
                      'Notification. You have acquired the qualifications to be a Player. Will you accept?',
                      { force: true }
                    )
                  }
                  className="font-display inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--sys-border-inner)] bg-black/75 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Play System Voice</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleAccept}
                  className="font-display min-h-[48px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-6 py-3 text-base font-bold tracking-[0.2em] text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35 focus-visible:outline-2 focus-visible:outline-[var(--sys-primary-bright)]"
                >
                  [ YES ]
                </button>
                <button
                  type="button"
                  onClick={handleDecline}
                  className="font-display min-h-[48px] border border-[var(--sys-border-inner)] bg-black/60 px-6 py-3 text-base font-bold tracking-[0.2em] text-[var(--sys-text-muted)] transition hover:border-[#ff334b] hover:text-[#ff8a98] focus-visible:outline-2 focus-visible:outline-[#ff334b]"
                >
                  [ NO ]
                </button>
              </div>
            </div>
          </SystemFrame>
        )}

        {phase === 'decline_warning' && (
          <SystemFrame
            header="[ ! ] SYSTEM WARNING"
            subtitle="Override Protocol Engaged"
            danger
            className="penalty-glitch"
          >
            <div className="space-y-5 py-4 text-center">
              <p className="font-display text-lg font-semibold leading-relaxed tracking-wider text-[#ff9aa6] system-danger-glow sm:text-xl">
                WARNING: Declining will leave your current state unchanged forever.
              </p>
              <div className="font-mono-num text-3xl font-bold tracking-[0.18em] text-[#ff334b] system-danger-glow">
                Force-accepting in {Math.max(1, countdown)}...
              </div>
              <p className="text-xs tracking-widest uppercase text-[#e598a2]">
                Heart rate stabilizing · Awakening forced
              </p>
            </div>
          </SystemFrame>
        )}

        {phase === 'calibrate' && (
          <SystemFrame
            header="[ ! ] PLAYER CALIBRATION"
            subtitle="Starting profile tuned for 80 kg, 5'8&quot; & Exam Season survival"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="player-name"
                  className="font-display mb-1.5 block text-xs font-semibold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]"
                >
                  Player Name
                </label>
                <input
                  id="player-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  maxLength={24}
                  className="min-h-[44px] w-full border border-[var(--sys-border)] bg-black/80 px-3.5 py-2.5 font-display text-base tracking-wider text-[var(--sys-text)] focus:border-[var(--sys-primary-bright)] focus:outline-none"
                  placeholder="Enter Player Name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="start-weight"
                    className="font-display mb-1.5 block text-xs font-semibold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]"
                  >
                    Current Weight (kg)
                  </label>
                  <input
                    id="start-weight"
                    type="number"
                    step="0.5"
                    value={startWeight}
                    onChange={(e) => {
                      setStartWeight(e.target.value);
                      setError('');
                    }}
                    className="font-mono-num min-h-[44px] w-full border border-[var(--sys-border)] bg-black/80 px-3.5 py-2.5 text-base text-[var(--sys-text)] focus:border-[var(--sys-primary-bright)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="goal-weight"
                    className="font-display mb-1.5 block text-xs font-semibold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]"
                  >
                    Goal Weight (kg)
                  </label>
                  <input
                    id="goal-weight"
                    type="number"
                    step="0.5"
                    value={goalWeight}
                    onChange={(e) => {
                      setGoalWeight(e.target.value);
                      setError('');
                    }}
                    className="font-mono-num min-h-[44px] w-full border border-[var(--sys-border)] bg-black/80 px-3.5 py-2.5 text-base text-[var(--sys-text)] focus:border-[var(--sys-primary-bright)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="font-display mb-2 block text-xs font-semibold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
                  Starting Gate Rank (Anti-Cheat Progression: Must Clear Previous Gate)
                </span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(['E', 'D', 'C', 'A'] as GateRankId[]).map((r) => {
                    const cfg = GATE_RANKS[r];
                    const locked = r !== 'E';
                    const active = rank === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          if (locked) return;
                          systemAudio.playChime(1.05);
                          setRank(r);
                        }}
                        className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 border p-2.5 text-center transition ${
                          locked
                            ? 'cursor-not-allowed border-slate-800 bg-black/40 opacity-50'
                            : active
                              ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)]'
                              : 'border-[var(--sys-border-inner)] bg-black/50 hover:border-[var(--sys-primary)]'
                        }`}
                      >
                        <GateRankBadge rank={r} size="sm" locked={locked} />
                        <span className="font-display text-[11px] font-semibold tracking-wider text-[var(--sys-text)]">
                          {r}-RANK
                        </span>
                        <span className="font-mono-num text-[10px] text-[var(--sys-text-muted)]">
                          {locked ? 'LOCKED' : `${cfg.xpMultiplier}x XP`}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-[var(--sys-text-muted)]">
                  {GATE_RANKS[rank].notes} Complete a full E-Rank Daily Quest to unlock D-Rank.
                </p>
              </div>

              {error && (
                <p role="alert" className="border border-[#ff334b]/70 bg-[#ff334b]/10 px-3 py-2 text-xs text-[#ff9aa6]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="font-display min-h-[48px] w-full border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-6 py-3 text-base font-bold tracking-[0.22em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
              >
                Begin Player Registration
              </button>
            </form>
          </SystemFrame>
        )}
      </div>
    </div>
  );
};
