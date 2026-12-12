import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Droplets, Footprints, Play, ShieldAlert, ShieldCheck, Smartphone, Square, Zap } from 'lucide-react';
import type { SystemState } from '../game/types';
import {
  evaluateDailyChecklist,
  formatCountdownHHMMSS,
  GATE_RANKS,
  getSleepBuffState,
} from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { GateRankBadge } from './GateRankBadge';
import { SystemFrame } from './SystemFrame';

interface DailyQuestScreenProps {
  state: SystemState;
  secondsToMidnight: number;
  onUpdateProgress: (
    patch: Partial<{
      pushups: number;
      squats: number;
      walkMinutes: number;
      walkSteps: number;
      waterMl: number;
      studyMinutes: number;
      studyEnabled: boolean;
    }>
  ) => void;
  onOpenGateSelector: () => void;
  onOpenProximityCounter: () => void;
  onOpenWalkTracker: () => void;
  onOpenStatusTab: () => void;
  onClaimMinimumSurvival: () => void;
  onOpenQuestComplete: () => void;
  onReadAloud?: () => void;
}

export const DailyQuestScreen: React.FC<DailyQuestScreenProps> = ({
  state,
  secondsToMidnight,
  onUpdateProgress,
  onOpenGateSelector,
  onOpenProximityCounter,
  onOpenWalkTracker,
  onOpenStatusTab,
  onClaimMinimumSurvival,
  onOpenQuestComplete,
  onReadAloud,
}) => {
  const rankCfg = GATE_RANKS[state.player.activeGateRank];
  const check = evaluateDailyChecklist(state.daily, state.player.activeGateRank);
  const sleepBuff = getSleepBuffState(state.daily.sleepHours);

  // Study Dungeon live local timer
  const [studyRunning, setStudyRunning] = useState(false);
  const [studySecondsElapsed, setStudySecondsElapsed] = useState(0);

  useEffect(() => {
    if (!studyRunning) return;
    const id = window.setInterval(() => {
      setStudySecondsElapsed((prev) => {
        const next = prev + 1;
        if (next % 60 === 0) {
          onUpdateProgress({ studyMinutes: state.daily.studyMinutes + 1 });
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [studyRunning, state.daily.studyMinutes, onUpdateProgress]);

  const pct = (val: number, max: number) => Math.min(100, Math.round((val / Math.max(1, max)) * 100));

  const waterLiters = (state.daily.waterMl / 1000).toFixed(2);
  const targetLiters = (check.targets.waterMl / 1000).toFixed(1);

  return (
    <SystemFrame
      header="[ ! ] QUEST INFO"
      subtitle="Daily Quest: Preparing to Become Strong"
      stackHeaderOnMobile
      onReadAloud={onReadAloud}
      readAloudLabel="Read Daily Quest aloud"
      headerRight={
        <div className="text-left sm:text-right">
          <div className="font-display text-[10px] tracking-[0.2em] uppercase text-[var(--sys-text-muted)]">
            Reset Countdown
          </div>
          <div className="font-mono-num text-lg font-bold tracking-widest text-[var(--sys-primary-bright)] system-text-glow">
            {formatCountdownHHMMSS(secondsToMidnight)}
          </div>
        </div>
      }
    >
      {/* Active Gate Rank Bar */}
      <div className="system-subpanel mb-5 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex items-center gap-3">
          <GateRankBadge rank={rankCfg.id} size="md" />
          <div>
            <div className="font-display text-sm font-bold tracking-[0.16em] text-[var(--sys-text)]">
              {rankCfg.id}-RANK: {rankCfg.name}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--sys-text-muted)]">
              <span className="font-mono-num">{rankCfg.xpMultiplier}x XP</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                Core Goals {check.coreCount}/{check.coreTotal}
              </span>
              {sleepBuff === 'FATIGUE_DEBUFF' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300">Fatigue Debuff (-30% reps active)</span>
                </>
              )}
              {sleepBuff === 'WELL_RESTED' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--sys-primary-bright)]">Well Rested (+25% XP)</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            systemAudio.playChime(1.08);
            onOpenGateSelector();
          }}
          className="font-display min-h-[44px] whitespace-nowrap border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] px-4 py-2 text-xs font-semibold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary-soft)]"
        >
          Switch Gate Rank
        </button>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3.5">
        {/* 1. Push-ups */}
        <div className="system-subpanel p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-6 w-6 items-center justify-center border text-xs ${
                  check.pushupsDone
                    ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                    : 'border-[var(--sys-border-inner)] text-[var(--sys-text-muted)]'
                }`}
              >
                {check.pushupsDone ? <Check className="h-3.5 w-3.5" /> : '1'}
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                  Push-ups
                </h3>
                <p className="text-xs text-[var(--sys-text-muted)]">
                  Wall, incline, or standard reps across the day
                </p>
              </div>
            </div>

            <div className="font-mono-num text-sm font-bold text-[var(--sys-primary-bright)]">
              [{state.daily.pushups} / {check.targets.pushups}]
            </div>
          </div>

          <div className="mt-3 h-2 w-full bg-black/80">
            <div
              className="h-full bg-[var(--sys-primary)] transition-all duration-200"
              style={{ width: `${pct(state.daily.pushups, check.targets.pushups)}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.1);
                onUpdateProgress({ pushups: state.daily.pushups + 1 });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-wider text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
            >
              +1 Rep
            </button>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.16);
                onUpdateProgress({ pushups: state.daily.pushups + 2 });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-border-inner)] bg-black/60 px-3.5 py-2 text-xs font-semibold text-[var(--sys-text)] transition hover:border-[var(--sys-primary)]"
            >
              +2 Reps
            </button>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.2);
                onOpenProximityCounter();
              }}
              className="ml-auto inline-flex min-h-[44px] items-center gap-2 border border-[var(--sys-border)] bg-black/70 px-3.5 py-2 text-xs font-semibold tracking-wider text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary-faint)]"
            >
              <Smartphone className="h-4 w-4" />
              <span>Proximity Counter</span>
            </button>
          </div>
        </div>

        {/* 2. Squats */}
        <div className="system-subpanel p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-6 w-6 items-center justify-center border text-xs ${
                  check.squatsDone
                    ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                    : 'border-[var(--sys-border-inner)] text-[var(--sys-text-muted)]'
                }`}
              >
                {check.squatsDone ? <Check className="h-3.5 w-3.5" /> : '2'}
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                  Squats
                </h3>
                <p className="text-xs text-[var(--sys-text-muted)]">Bodyweight squats · builds STR</p>
              </div>
            </div>

            <div className="font-mono-num text-sm font-bold text-[var(--sys-primary-bright)]">
              [{state.daily.squats} / {check.targets.squats}]
            </div>
          </div>

          <div className="mt-3 h-2 w-full bg-black/80">
            <div
              className="h-full bg-[var(--sys-primary)] transition-all duration-200"
              style={{ width: `${pct(state.daily.squats, check.targets.squats)}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.06);
                onUpdateProgress({ squats: state.daily.squats + 1 });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
            >
              +1 Squat
            </button>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.15);
                onUpdateProgress({ squats: state.daily.squats + 5 });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-border-inner)] bg-black/60 px-4 py-2 text-xs font-semibold text-[var(--sys-text)] transition hover:border-[var(--sys-primary)]"
            >
              +5 Squats
            </button>
          </div>
        </div>

        {/* 3. Movement / Walk */}
        <div className="system-subpanel p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-6 w-6 items-center justify-center border text-xs ${
                  check.walkDone
                    ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                    : 'border-[var(--sys-border-inner)] text-[var(--sys-text-muted)]'
                }`}
              >
                {check.walkDone ? <Check className="h-3.5 w-3.5" /> : '3'}
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                  Movement / Walk
                </h3>
                <p className="text-xs text-[var(--sys-text-muted)]">
                  Offline sensor & GPS tracking · builds AGI
                </p>
              </div>
            </div>

            <div className="font-mono-num text-right text-sm font-bold text-[var(--sys-primary-bright)]">
              [{state.daily.walkMinutes} / {check.targets.walkMinutes} min]
              <span className="ml-2 text-xs font-normal text-[var(--sys-text-muted)]">
                ({state.daily.walkSteps.toLocaleString()} steps)
              </span>
            </div>
          </div>

          <div className="mt-3 h-2 w-full bg-black/80">
            <div
              className="h-full bg-[var(--sys-primary)] transition-all duration-200"
              style={{
                width: `${Math.max(
                  pct(state.daily.walkMinutes, check.targets.walkMinutes),
                  pct(state.daily.walkSteps, check.targets.walkSteps)
                )}%`,
              }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.08);
                onUpdateProgress({
                  walkMinutes: state.daily.walkMinutes + 5,
                  walkSteps: state.daily.walkSteps + 500,
                });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
            >
              +5 Min Walk
            </button>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.18);
                onOpenWalkTracker();
              }}
              className="ml-auto inline-flex min-h-[44px] items-center gap-2 border border-[var(--sys-border)] bg-black/70 px-3.5 py-2 text-xs font-semibold tracking-wider text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary-faint)]"
            >
              <Footprints className="h-4 w-4" />
              <span>Walk Tracker</span>
            </button>
          </div>
        </div>

        {/* 4. Calorie Shield Status */}
        <div
          className={`system-subpanel p-3.5 ${
            check.calorieStatus.isPoisoned ? 'border-[#ff334b]/80 bg-[#ff334b]/10' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-6 w-6 items-center justify-center border text-xs ${
                  check.calorieStatus.isPoisoned
                    ? 'border-[#ff334b] text-[#ff8a98]'
                    : 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                }`}
              >
                {check.calorieStatus.isPoisoned ? (
                  <ShieldAlert className="h-3.5 w-3.5" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" />
                )}
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                  Calorie Shield
                </h3>
                <p className="text-xs text-[var(--sys-text-muted)]">
                  {check.calorieStatus.isPoisoned
                    ? `Poison Damage active (+${check.calorieStatus.overBy} kcal over limit)`
                    : state.daily.recoveryRationActive
                      ? 'Protected by [ RECOVERY RATION ]'
                      : 'Shield intact · log meals anytime in Status'}
                </p>
              </div>
            </div>

            <div
              className={`font-mono-num text-sm font-bold ${
                check.calorieStatus.isPoisoned ? 'text-[#ff8a98]' : 'text-[var(--sys-primary-bright)]'
              }`}
            >
              {Math.max(0, check.calorieStatus.remaining)} / {state.daily.calorieLimit} MP
            </div>
          </div>

          <div className="mt-3 h-2 w-full bg-black/80">
            <div
              className="h-full transition-all duration-200"
              style={{
                width: `${check.calorieStatus.isPoisoned ? 100 : check.calorieStatus.percentRemaining}%`,
                backgroundColor: check.calorieStatus.isPoisoned ? '#ff334b' : 'var(--sys-primary)',
              }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="font-mono-num text-xs text-[var(--sys-text-muted)]">
              Consumed: {state.daily.caloriesConsumed} kcal
            </span>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.05);
                onOpenStatusTab();
              }}
              className="min-h-[44px] border border-[var(--sys-border-inner)] bg-black/70 px-3.5 py-2 text-xs font-semibold tracking-wider text-[var(--sys-primary-bright)] transition hover:border-[var(--sys-primary)]"
            >
              Log Meal / Shield
            </button>
          </div>
        </div>

        {/* 5. Water Intake */}
        <div className="system-subpanel p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-6 w-6 items-center justify-center border text-xs ${
                  check.waterDone
                    ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                    : 'border-[var(--sys-border-inner)] text-[var(--sys-text-muted)]'
                }`}
              >
                {check.waterDone ? <Check className="h-3.5 w-3.5" /> : <Droplets className="h-3.5 w-3.5" />}
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                  Water Intake
                </h3>
                <p className="text-xs text-[var(--sys-text-muted)]">Hydration curbs cravings & supports VIT</p>
              </div>
            </div>

            <div className="font-mono-num text-sm font-bold text-[var(--sys-primary-bright)]">
              [{waterLiters} / {targetLiters} L]
            </div>
          </div>

          <div className="mt-3 h-2 w-full bg-black/80">
            <div
              className="h-full bg-[var(--sys-primary)] transition-all duration-200"
              style={{ width: `${pct(state.daily.waterMl, check.targets.waterMl)}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.22);
                onUpdateProgress({ waterMl: state.daily.waterMl + 250 });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.28);
                onUpdateProgress({ waterMl: state.daily.waterMl + 500 });
              }}
              className="font-mono-num min-h-[44px] border border-[var(--sys-border-inner)] bg-black/60 px-4 py-2 text-xs font-semibold text-[var(--sys-text)] transition hover:border-[var(--sys-primary)]"
            >
              +500 ml
            </button>
          </div>
        </div>

        {/* 6. Optional Exam Mode: [ STUDY DUNGEON ] */}
        <div className="system-subpanel p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center border border-[var(--sys-border-inner)] text-[var(--sys-primary-bright)]">
                <BookOpen className="h-3.5 w-3.5" />
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                  [ STUDY DUNGEON ]
                </h3>
                <p className="text-xs text-[var(--sys-text-muted)]">
                  Optional Exam Quest · Focused revision grants INT & +40 XP
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.0);
                onUpdateProgress({ studyEnabled: !state.daily.studyEnabled });
              }}
              className="min-h-[40px] border border-[var(--sys-border-inner)] bg-black/60 px-3 py-1.5 text-xs font-semibold tracking-wider text-[var(--sys-text-muted)] transition hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              {state.daily.studyEnabled ? 'Enabled' : 'Hidden'}
            </button>
          </div>

          {state.daily.studyEnabled && (
            <>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="text-[var(--sys-text-muted)]">
                  {studyRunning
                    ? `Active Focus Session: ${formatCountdownHHMMSS(studySecondsElapsed)}`
                    : 'Bonus Exam Quest'}
                </span>
                <span className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
                  [{state.daily.studyMinutes} / {check.targets.studyMinutes} min]
                </span>
              </div>
              <div className="mt-2 h-2 w-full bg-black/80">
                <div
                  className="h-full bg-[var(--sys-primary)] transition-all duration-200"
                  style={{ width: `${pct(state.daily.studyMinutes, check.targets.studyMinutes)}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(1.12);
                    onUpdateProgress({ studyMinutes: state.daily.studyMinutes + 25 });
                  }}
                  className="font-mono-num min-h-[44px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-3.5 py-2 text-xs font-bold text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
                >
                  +25m Revision
                </button>
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(studyRunning ? 0.9 : 1.15);
                    setStudyRunning((r) => !r);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--sys-border-inner)] bg-black/60 px-3.5 py-2 text-xs font-semibold text-[var(--sys-text)] transition hover:border-[var(--sys-primary)]"
                >
                  {studyRunning ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{studyRunning ? 'Pause Timer' : 'Start Focus Timer'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Anti-Laziness Minimum Survival & Quest Complete Actions */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="system-subpanel flex flex-col justify-between gap-2.5 p-3.5">
          <div>
            <div className="font-display flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
              <Zap className="h-4 w-4" />
              <span>Minimum Survival Rule</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--sys-text-muted)]">
              Exhausted from exams? Even 1 rep or a 5-min walk protects your streak for 50% XP so you never quit.
            </p>
          </div>
          <button
            type="button"
            disabled={!check.minimumSurvival || state.daily.minimumSurvivalClaimed || state.daily.rewardClaimed}
            onClick={onClaimMinimumSurvival}
            className="font-display min-h-[44px] w-full border border-[var(--sys-border)] bg-black/70 px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase text-[var(--sys-text)] transition hover:border-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary-faint)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {state.daily.rewardClaimed
              ? 'Full Quest Cleared'
              : state.daily.minimumSurvivalClaimed
                ? 'Streak Saved (Survival Active)'
                : check.minimumSurvival
                  ? 'Activate Minimum Survival (50% XP)'
                  : 'Log 1 Rep or 5m Walk to Unlock'}
          </button>
        </div>

        <div className="system-subpanel flex flex-col justify-between gap-2.5 p-3.5">
          <div>
            <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
              Daily Quest Completion
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--sys-text-muted)]">
              Clear all 5 core objectives to trigger the 3-Reward Popup: Gold, Ability Points, and a glowing [ RANDOM BOX ].
            </p>
          </div>
          <button
            type="button"
            disabled={!check.allCoreDone}
            onClick={() => {
              systemAudio.playLevelUp();
              onOpenQuestComplete();
            }}
            className="font-display min-h-[44px] w-full border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35 disabled:cursor-not-allowed disabled:border-[var(--sys-border-inner)] disabled:bg-black/50 disabled:text-[var(--sys-text-muted)] disabled:opacity-50"
          >
            {state.daily.rewardClaimed
              ? 'View Quest Rewards'
              : check.allCoreDone
                ? 'Open [ QUEST COMPLETE ] Rewards'
                : `${check.coreCount} / ${check.coreTotal} Core Objectives Done`}
          </button>
        </div>
      </div>

      {/* Iconic Glowing Red Warning Footer */}
      <div className="mt-5 border-t border-[#ff334b]/40 pt-4 text-center">
        <p className="font-display text-xs font-semibold tracking-[0.14em] uppercase text-[#ff5a6e] system-danger-glow sm:text-sm">
          WARNING: Failure to complete the daily quest will result in an appropriate penalty.
        </p>
      </div>
    </SystemFrame>
  );
};
