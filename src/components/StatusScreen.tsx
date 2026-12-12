import React, { useState } from 'react';
import { Moon, Plus, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import type { StatKey, SystemState } from '../game/types';
import {
  deriveHunterRankBadge,
  derivePlayerJob,
  getCalorieShieldStatus,
  getSleepBuffState,
} from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { GateRankBadge } from './GateRankBadge';
import { SystemFrame } from './SystemFrame';

interface StatusScreenProps {
  state: SystemState;
  onAllocateStat: (stat: StatKey) => void;
  onLogMeal: (label: string, calories: number) => void;
  onDeleteMeal: (mealId: string) => void;
  onToggleNoLateNight: () => void;
  onActivateRecoveryRation: () => void;
  onLogSleep: (hours: number) => void;
  onSelectTitle: (title: string) => void;
  onReadAloud?: () => void;
}

const STAT_META: Record<StatKey, { label: string; source: string }> = {
  STR: { label: 'Strength', source: 'Push-ups & Squats' },
  AGI: { label: 'Agility', source: 'Walking & Steps' },
  VIT: { label: 'Vitality', source: 'Calorie Shield, Water & Sleep' },
  INT: { label: 'Intelligence', source: 'Study Dungeon Revision' },
};

export const StatusScreen: React.FC<StatusScreenProps> = ({
  state,
  onAllocateStat,
  onLogMeal,
  onDeleteMeal,
  onToggleNoLateNight,
  onActivateRecoveryRation,
  onLogSleep,
  onSelectTitle,
  onReadAloud,
}) => {
  const [mealLabel, setMealLabel] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [mealError, setMealError] = useState('');
  const [flashingStat, setFlashingStat] = useState<StatKey | null>(null);

  const calorie = getCalorieShieldStatus(state.daily);
  const sleepBuff = getSleepBuffState(state.daily.sleepHours);
  const job = derivePlayerJob(state.player.startWeightKg, state.player.currentWeightKg, state.player.level);
  const hunterRank = deriveHunterRankBadge(
    state.player.level,
    state.player.currentWeightKg,
    state.player.startWeightKg
  );

  const xpPct = Math.min(100, Math.round((state.player.xp / Math.max(1, state.player.xpToNext)) * 100));

  const handleMealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const kcal = Number(mealCalories);
    if (!Number.isFinite(kcal) || kcal <= 0 || kcal > 5000) {
      setMealError('Enter calories between 1 and 5,000.');
      return;
    }
    systemAudio.playChime(0.95);
    onLogMeal(mealLabel || 'Meal', kcal);
    setMealLabel('');
    setMealCalories('');
    setMealError('');
  };

  const handleAllocate = (stat: StatKey) => {
    if (state.player.abilityPoints <= 0) return;
    systemAudio.playChime(1.3);
    setFlashingStat(stat);
    onAllocateStat(stat);
    window.setTimeout(() => setFlashingStat(null), 350);
  };

  return (
    <SystemFrame
      header="[ STATUS ]"
      subtitle="Player Character Sheet & Biological Recovery"
      onReadAloud={onReadAloud}
      readAloudLabel="Read Status window aloud"
      headerRight={
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="font-display text-[10px] tracking-[0.2em] uppercase text-[var(--sys-text-muted)]">
              Level
            </div>
            <div className="font-mono-num text-2xl font-bold text-[var(--sys-primary-bright)] system-text-glow">
              {state.player.level}
            </div>
          </div>
          <GateRankBadge rank={hunterRank} size="md" />
        </div>
      }
    >
      {/* Identity Header */}
      <div className="system-subpanel mb-5 grid gap-4 p-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="font-display text-xs tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
            Name
          </div>
          <div className="font-display text-xl font-bold tracking-[0.16em] text-[var(--sys-text)]">
            {state.player.name}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sys-text-muted)]">
            <span>
              Job: <strong className="text-[var(--sys-primary-bright)]">{job}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>Height: {state.player.heightDisplay}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              Weight: {state.player.currentWeightKg.toFixed(1)} kg → {state.player.goalWeightKg.toFixed(1)} kg
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2">
          <label
            htmlFor="active-title-select"
            className="font-display text-xs tracking-[0.18em] uppercase text-[var(--sys-text-muted)]"
          >
            Active Title
          </label>
          <select
            id="active-title-select"
            value={state.player.activeTitle}
            onChange={(e) => {
              systemAudio.playChime(1.1);
              onSelectTitle(e.target.value);
            }}
            className="min-h-[44px] border border-[var(--sys-border)] bg-black/80 px-3 py-2 text-sm text-[var(--sys-primary-bright)] focus:border-[var(--sys-primary-bright)] focus:outline-none"
          >
            {state.player.unlockedTitles.map((t) => (
              <option key={t} value={t} className="bg-black text-white">
                {t}
              </option>
            ))}
          </select>
          <div className="space-y-1">
            <div className="flex justify-between font-mono-num text-[11px] text-[var(--sys-text-muted)]">
              <span>EXP</span>
              <span>
                {state.player.xp} / {state.player.xpToNext}
              </span>
            </div>
            <div className="h-1.5 w-full bg-black">
              <div className="h-full bg-[var(--sys-primary)]" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* HP Bar — The Calorie Shield */}
      <div
        className={`system-subpanel mb-5 p-4 ${
          calorie.isPoisoned ? 'border-[#ff334b] bg-[#ff334b]/10' : ''
        }`}
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {calorie.isPoisoned ? (
              <ShieldAlert className="h-4 w-4 text-[#ff5a6e]" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-[var(--sys-primary-bright)]" />
            )}
            <h3 className="font-display text-sm font-bold tracking-[0.16em] uppercase text-[var(--sys-text)]">
              HP / THE CALORIE SHIELD
            </h3>
          </div>
          <div
            className={`font-mono-num text-sm font-bold ${
              calorie.isPoisoned ? 'text-[#ff8a98]' : 'text-[var(--sys-primary-bright)]'
            }`}
          >
            {Math.max(0, calorie.remaining)} / {state.daily.calorieLimit} MP
          </div>
        </div>

        <div className="h-3 w-full border border-[var(--sys-border-inner)] bg-black/80">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${calorie.isPoisoned ? 100 : calorie.percentRemaining}%`,
              backgroundColor: calorie.isPoisoned ? '#ff334b' : 'var(--sys-primary)',
            }}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--sys-text-muted)]">
            {calorie.isPoisoned
              ? `POISON DAMAGE: +${calorie.overBy} kcal over limit (-35% Daily XP)`
              : state.daily.recoveryRationActive
                ? 'Cheat meal shielded by [ RECOVERY RATION ] — zero Poison Damage.'
                : 'No fixed meal clock required. Eat anytime within your 1,900 MP budget.'}
          </span>

          {state.player.inventory.recoveryRations > 0 && !state.daily.recoveryRationActive && (
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.25);
                onActivateRecoveryRation();
              }}
              className="min-h-[40px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--sys-primary-bright)]"
            >
              Use [ RECOVERY RATION ] ({state.player.inventory.recoveryRations})
            </button>
          )}
        </div>

        {/* Log Meal Form */}
        <form onSubmit={handleMealSubmit} className="mt-4 grid gap-2.5 sm:grid-cols-[1fr_130px_auto]">
          <input
            type="text"
            aria-label="Meal description"
            value={mealLabel}
            onChange={(e) => setMealLabel(e.target.value)}
            placeholder="Meal name (e.g. Chicken Rice)"
            className="min-h-[44px] border border-[var(--sys-border-inner)] bg-black/80 px-3 py-2 text-sm text-[var(--sys-text)] placeholder:text-[var(--sys-text-muted)]/60 focus:border-[var(--sys-primary)] focus:outline-none"
          />
          <input
            type="number"
            aria-label="Meal calories"
            value={mealCalories}
            onChange={(e) => {
              setMealCalories(e.target.value);
              setMealError('');
            }}
            placeholder="kcal"
            className="font-mono-num min-h-[44px] border border-[var(--sys-border-inner)] bg-black/80 px-3 py-2 text-sm text-[var(--sys-text)] placeholder:text-[var(--sys-text-muted)]/60 focus:border-[var(--sys-primary)] focus:outline-none"
          />
          <button
            type="submit"
            className="font-display min-h-[44px] whitespace-nowrap border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
          >
            Drain Shield
          </button>
        </form>

        {/* Quick Calorie Presets */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {[
            { label: 'Snack', kcal: 200 },
            { label: 'Light Meal', kcal: 450 },
            { label: 'Full Meal', kcal: 650 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                systemAudio.playChime(0.95);
                onLogMeal(preset.label, preset.kcal);
              }}
              className="font-mono-num min-h-[40px] border border-[var(--sys-border-inner)] bg-black/60 px-3 py-1.5 text-xs text-[var(--sys-text-muted)] transition hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              +{preset.kcal} {preset.label}
            </button>
          ))}
        </div>

        {mealError && (
          <p role="alert" className="mt-2 text-xs text-[#ff8a98]">
            {mealError}
          </p>
        )}

        {/* Logged Meals List */}
        {state.daily.meals.length > 0 && (
          <ul className="mt-3 divide-y divide-[var(--sys-border-inner)] border-t border-[var(--sys-border-inner)] pt-2">
            {state.daily.meals.map((meal) => (
              <li key={meal.id} className="flex items-center justify-between py-2 text-xs">
                <div>
                  <span className="font-medium text-[var(--sys-text)]">{meal.label}</span>
                  <span className="ml-2 text-[var(--sys-text-muted)]">{meal.timestamp}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num font-semibold text-[var(--sys-primary-bright)]">
                    -{meal.calories} MP
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove meal ${meal.label}`}
                    onClick={() => {
                      systemAudio.playChime(0.85);
                      onDeleteMeal(meal.id);
                    }}
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center text-[var(--sys-text-muted)] hover:text-[#ff8a98]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* [ NO LATE-NIGHT RAIDS ] Toggle */}
        <div className="mt-4 flex min-h-[44px] items-center justify-between gap-3 border-t border-[var(--sys-border-inner)] pt-3">
          <div>
            <span className="font-display block text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
              [ NO LATE-NIGHT RAIDS ]
            </span>
            <span className="text-xs text-[var(--sys-text-muted)]">
              No food 2 hours before sleep · grants +1 VIT & +20 XP
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.daily.noLateNightRaids}
            aria-label="No Late-Night Raids"
            onClick={() => {
              systemAudio.playChime(1.18);
              onToggleNoLateNight();
            }}
            className={`font-display min-h-[44px] min-w-[78px] shrink-0 border px-3 py-2 text-xs font-bold tracking-[0.16em] uppercase transition ${
              state.daily.noLateNightRaids
                ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                : 'border-[var(--sys-border-inner)] bg-black/80 text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)]'
            }`}
          >
            {state.daily.noLateNightRaids ? 'ACTIVE' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Sleep / Fatigue Recovery */}
      <div className="system-subpanel mb-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-[var(--sys-primary-bright)]" />
            <h3 className="font-display text-sm font-bold tracking-[0.16em] uppercase text-[var(--sys-text)]">
              [ STATUS RECOVERY ] — SLEEP
            </h3>
          </div>
          <span className="font-mono-num text-sm font-bold text-[var(--sys-primary-bright)]">
            {state.daily.sleepHours !== null ? `${state.daily.sleepHours} hrs logged` : 'Not logged yet'}
          </span>
        </div>

        <p className="mt-1.5 text-xs text-[var(--sys-text-muted)]">
          Rewards total sleep duration regardless of bedtime. 7+ hrs activates [ WELL RESTED ] (+25% XP). Under 6 hrs activates [ FATIGUE DEBUFF ] (-30% physical reps).
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {[4, 5, 5.5, 6, 7, 8, 9].map((hrs) => {
            const selected = state.daily.sleepHours === hrs;
            return (
              <button
                key={hrs}
                type="button"
                onClick={() => {
                  systemAudio.playChime(hrs >= 7 ? 1.25 : 0.9);
                  onLogSleep(hrs);
                }}
                className={`font-mono-num min-h-[44px] min-w-[54px] border px-3 py-2 text-xs font-bold transition ${
                  selected
                    ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                    : 'border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]'
                }`}
              >
                {hrs}h
              </button>
            );
          })}
        </div>

        <div className="mt-3 text-xs">
          {sleepBuff === 'WELL_RESTED' && (
            <div className="border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] px-3 py-2 font-display tracking-wider text-[var(--sys-primary-bright)]">
              ACTIVE BUFF: [ WELL RESTED ] — +25% XP all day
            </div>
          )}
          {sleepBuff === 'FATIGUE_DEBUFF' && (
            <div className="border border-amber-400/60 bg-amber-500/10 px-3 py-2 font-display tracking-wider text-amber-200">
              ACTIVE DEBUFF: [ FATIGUE DEBUFF ] — Physical quest reps auto-reduced by 30% to prevent burnout
            </div>
          )}
          {sleepBuff === 'NONE' && state.daily.sleepHours !== null && (
            <div className="text-[var(--sys-text-muted)]">
              Normal Recovery active (6–6.5 hrs). Aim for 7+ hrs tomorrow for [ WELL RESTED ].
            </div>
          )}
        </div>
      </div>

      {/* Core Stats with Interactive [ + ] Buttons */}
      <div className="system-subpanel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold tracking-[0.16em] uppercase text-[var(--sys-text)]">
            Core Attributes
          </h3>
          <div className="font-mono-num text-xs font-bold text-[var(--sys-primary-bright)]">
            Available Ability Points: {state.player.abilityPoints}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(['STR', 'AGI', 'VIT', 'INT'] as StatKey[]).map((stat) => (
            <div
              key={stat}
              className={`flex items-center justify-between border border-[var(--sys-border-inner)] bg-black/70 px-3.5 py-3 ${
                flashingStat === stat ? 'animate-stat-flash border-[var(--sys-primary-bright)]' : ''
              }`}
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-base font-bold tracking-[0.16em] text-[var(--sys-primary-bright)]">
                    {stat}
                  </span>
                  <span className="text-xs text-[var(--sys-text-muted)]">{STAT_META[stat].label}</span>
                </div>
                <div className="text-[11px] text-[var(--sys-text-muted)]">{STAT_META[stat].source}</div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-num text-xl font-bold text-[var(--sys-text)]">
                  {state.player.stats[stat]}
                </span>
                <button
                  type="button"
                  disabled={state.player.abilityPoints <= 0}
                  aria-label={`Increase ${stat}`}
                  onClick={() => handleAllocate(stat)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/40 disabled:cursor-not-allowed disabled:border-[var(--sys-border-inner)] disabled:bg-black/40 disabled:text-[var(--sys-text-muted)] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SystemFrame>
  );
};
