import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Flame,
  Lock,
  Moon,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Skull,
  Sparkles,
  TrendingDown,
  Volume2,
  X,
} from 'lucide-react';
import type { ActiveTab, ShadowBoss, StatKey, SystemState } from '../game/types';
import { formatCountdownHHMMSS, getHunterProfileSummary } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { systemVoice } from '../utils/voiceEngine';
import { GateRankBadge } from './GateRankBadge';
import { SystemFrame } from './SystemFrame';

interface ProfileScreenProps {
  state: SystemState;
  secondsToMidnight: number;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenGateSelector: () => void;
  onOpenAlarmsModal: () => void;
  onUpdateProfile: (updates: {
    name?: string;
    heightDisplay?: string;
    goalWeightKg?: number;
    calorieLimit?: number;
  }) => { error?: string };
  onLogWeight: (weightKg: number) => { newlyDefeatedBosses: ShadowBoss[]; error?: string };
  onReadAloud?: () => void;
}

const STAT_META: { key: StatKey; label: string; hint: string }[] = [
  { key: 'STR', label: 'Strength', hint: 'Push-ups & Squats' },
  { key: 'AGI', label: 'Agility', hint: 'Walking & Weight Loss' },
  { key: 'VIT', label: 'Vitality', hint: 'Sleep, Water & Calories' },
  { key: 'INT', label: 'Intelligence', hint: 'Study Dungeon Focus' },
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  state,
  secondsToMidnight,
  onNavigateTab,
  onOpenGateSelector,
  onOpenAlarmsModal,
  onUpdateProfile,
  onLogWeight,
  onReadAloud,
}) => {
  const { player, daily, weightHistory, purchases, alarms } = state;
  const summary = useMemo(() => getHunterProfileSummary(state), [state]);

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(player.name);
  const [heightInput, setHeightInput] = useState(player.heightDisplay);
  const [goalWeightInput, setGoalWeightInput] = useState(String(player.goalWeightKg));
  const [calorieLimitInput, setCalorieLimitInput] = useState(String(daily.calorieLimit));
  const [editFeedback, setEditFeedback] = useState<string | null>(null);

  const [quickWeightInput, setQuickWeightInput] = useState(player.currentWeightKg.toFixed(1));
  const [weightFeedback, setWeightFeedback] = useState<{ text: string; danger?: boolean } | null>(null);

  const openEditor = () => {
    systemAudio.playChime(1.05);
    setNameInput(player.name);
    setHeightInput(player.heightDisplay);
    setGoalWeightInput(String(player.goalWeightKg));
    setCalorieLimitInput(String(daily.calorieLimit));
    setEditFeedback(null);
    setEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onUpdateProfile({
      name: nameInput,
      heightDisplay: heightInput,
      goalWeightKg: Number(goalWeightInput),
      calorieLimit: Number(calorieLimitInput),
    });
    if (res.error) {
      systemAudio.playWarningPulse();
      setEditFeedback(res.error);
      return;
    }
    systemAudio.playChime(1.25);
    setEditFeedback(null);
    setEditing(false);
  };

  const handleQuickWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(quickWeightInput);
    const res = onLogWeight(val);
    if (res.error) {
      systemAudio.playWarningPulse();
      setWeightFeedback({ text: res.error, danger: true });
      return;
    }
    systemAudio.playChime(1.2);
    if (res.newlyDefeatedBosses.length > 0) {
      setWeightFeedback({
        text: `Weight logged (${val.toFixed(1)} kg)! ${res.newlyDefeatedBosses[0].bossName} defeated — tap Shadow Army to [ ARISE ].`,
      });
    } else {
      setWeightFeedback({ text: `Weight recorded at ${val.toFixed(1)} kg.` });
    }
  };

  const statusTone =
    summary.todayStatus === 'CLEARED'
      ? 'border-emerald-400/70 bg-emerald-950/30 text-emerald-300'
      : summary.todayStatus === 'SURVIVAL'
        ? 'border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] text-[var(--sys-primary-bright)]'
        : summary.todayStatus === 'AT_RISK'
          ? 'border-[#ff334b]/80 bg-[#2a070d]/70 text-[#ff8a98]'
          : 'border-[var(--sys-border-inner)] bg-black/70 text-[var(--sys-primary-bright)]';

  const recentWeights = weightHistory.slice(0, 7);
  const maxStatVal = Math.max(20, ...Object.values(player.stats));

  return (
    <div className="space-y-5">
      {/* 1. HUNTER DOSSIER & CURRENT SITUATION OVERVIEW */}
      <SystemFrame
        header="[ ! ] HUNTER PROFILE"
        subtitle="Complete Situation Assessment & Progression Dossier"
        stackHeaderOnMobile
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (onReadAloud) {
                  onReadAloud();
                  return;
                }
                const briefing = `Hunter Profile Briefing. ${player.name}, Level ${player.level}, ${summary.hunterRank}-Rank Hunter. Current weight ${player.currentWeightKg.toFixed(1)} kilograms, ${summary.weightLostKg.toFixed(1)} kilograms lost, ${summary.weightRemainingKg.toFixed(1)} kilograms remaining to goal. Today's Daily Quest: ${summary.checklist.coreCount} of ${summary.checklist.coreTotal} objectives complete. ${summary.directive}`;
                systemVoice.speak(briefing, {
                  tone: summary.todayStatus === 'AT_RISK' ? 'warning' : 'normal',
                  force: true,
                });
              }}
              className="font-display inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--sys-border-inner)] bg-black/80 px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)] transition hover:border-[var(--sys-primary)]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Voice Briefing</span>
            </button>
            <button
              type="button"
              onClick={() => (editing ? setEditing(false) : openEditor())}
              className="font-display inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary-soft)]"
            >
              {editing ? <X className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
              <span>{editing ? 'Close' : 'Edit Profile'}</span>
            </button>
          </div>
        }
      >
        {/* Identity Header */}
        <div className="system-subpanel p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <GateRankBadge rank={summary.hunterRank} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-bold tracking-[0.16em] text-[var(--sys-text)]">
                    {player.name}
                  </h3>
                  <span className="font-mono-num border border-[var(--sys-border-inner)] bg-black/80 px-2 py-0.5 text-xs font-bold text-[var(--sys-primary-bright)]">
                    LV. {player.level}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-[var(--sys-text-muted)]">
                  Job: <span className="text-[var(--sys-text)]">{summary.job}</span> · Title:{' '}
                  <span className="text-[var(--sys-primary-bright)]">{player.activeTitle}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--sys-text-muted)]">
                  <span>Height: {player.heightDisplay}</span>
                  <span>
                    BMI: <strong className="font-mono-num text-[var(--sys-text)]">{summary.bmi.toFixed(1)}</strong> (
                    {summary.bmiCategory})
                  </span>
                  <span>
                    Active Gate: <strong className="text-[var(--sys-primary-bright)]">{player.activeGateRank}-Rank</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className={`inline-block border px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.16em] uppercase ${statusTone}`}>
                {summary.todayStatusLabel}
              </div>
              <div className="mt-1.5 font-mono-num text-xs text-[var(--sys-text-muted)]">
                Reset in <span className="font-bold text-[var(--sys-primary-bright)]">{formatCountdownHHMMSS(secondsToMidnight)}</span>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-display tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                Level Progress
              </span>
              <span className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
                {player.xp} / {player.xpToNext} XP ({summary.xpPct}%)
              </span>
            </div>
            <div className="h-2 w-full border border-[var(--sys-border-inner)] bg-black">
              <div
                className="h-full bg-[var(--sys-primary)] shadow-[0_0_10px_var(--sys-glow)] transition-all duration-300"
                style={{ width: `${summary.xpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Inline Profile Editor */}
        {editing && (
          <form onSubmit={handleSaveProfile} className="system-subpanel mt-4 border-[var(--sys-primary)] p-4">
            <div className="font-display mb-3 text-xs font-bold tracking-[0.18em] uppercase text-[var(--sys-primary-bright)]">
              [ CALIBRATE PLAYER PROFILE ]
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-display block tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  Hunter Name
                </span>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={20}
                  className="mt-1 min-h-[42px] w-full border border-[var(--sys-border-inner)] bg-black px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-display block tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  Height (e.g. 5&apos;8&quot; or 173 cm)
                </span>
                <input
                  type="text"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  maxLength={14}
                  className="mt-1 min-h-[42px] w-full border border-[var(--sys-border-inner)] bg-black px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-display block tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  Goal Weight (kg)
                </span>
                <input
                  type="number"
                  step="0.5"
                  min={40}
                  max={200}
                  value={goalWeightInput}
                  onChange={(e) => setGoalWeightInput(e.target.value)}
                  className="font-mono-num mt-1 min-h-[42px] w-full border border-[var(--sys-border-inner)] bg-black px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-display block tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  Daily Calorie Shield Limit (kcal)
                </span>
                <input
                  type="number"
                  step="50"
                  min={1200}
                  max={4000}
                  value={calorieLimitInput}
                  onChange={(e) => setCalorieLimitInput(e.target.value)}
                  className="font-mono-num mt-1 min-h-[42px] w-full border border-[var(--sys-border-inner)] bg-black px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
                />
              </label>
            </div>

            {editFeedback && <p className="mt-2.5 text-xs text-[#ff8a98]">{editFeedback}</p>}

            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                type="submit"
                className="font-display min-h-[42px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary-faint)]"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="font-display min-h-[42px] border border-[var(--sys-border-inner)] bg-black px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-text-muted)] hover:text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* System Tactical Directive */}
        <div
          className={`mt-4 flex items-start gap-3 border px-4 py-3 ${
            summary.todayStatus === 'AT_RISK'
              ? 'border-[#ff334b]/70 bg-[#2a070d]/45'
              : 'border-[var(--sys-primary)]/60 bg-[var(--sys-primary-faint)]'
          }`}
        >
          {summary.todayStatus === 'AT_RISK' ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8a98]" />
          ) : (
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sys-primary-bright)]" />
          )}
          <div className="min-w-0 flex-1">
            <div className="font-display text-[10px] font-bold tracking-[0.2em] uppercase text-[var(--sys-primary-bright)]">
              [ SYSTEM DIRECTIVE — CURRENT SITUATION ]
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--sys-text)]">{summary.directive}</p>
          </div>
        </div>

        {/* 4-Tile Live Situation Grid */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {/* Today's Daily Quest */}
          <div className="system-subpanel flex flex-col justify-between p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <ClipboardList className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                  Today&apos;s Daily Quest
                </span>
                <span className="font-mono-num text-xs font-bold text-[var(--sys-primary-bright)]">
                  {summary.checklist.coreCount} / {summary.checklist.coreTotal}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Push-ups</span>
                  <span className="font-mono-num text-[var(--sys-text)]">
                    {daily.pushups}/{summary.checklist.targets.pushups}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Squats</span>
                  <span className="font-mono-num text-[var(--sys-text)]">
                    {daily.squats}/{summary.checklist.targets.squats}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Walk</span>
                  <span className="font-mono-num text-[var(--sys-text)]">
                    {daily.walkMinutes}/{summary.checklist.targets.walkMinutes}m
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Water</span>
                  <span className="font-mono-num text-[var(--sys-text)]">
                    {(daily.waterMl / 1000).toFixed(1)}/{(summary.checklist.targets.waterMl / 1000).toFixed(1)}L
                  </span>
                </div>
                {daily.studyEnabled && (
                  <div className="col-span-2 flex justify-between border-t border-[var(--sys-border-inner)] pt-1">
                    <span className="text-[var(--sys-text-muted)]">Study Dungeon</span>
                    <span className="font-mono-num text-[var(--sys-primary-bright)]">
                      {daily.studyMinutes}/{summary.checklist.targets.studyMinutes} min
                    </span>
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.05);
                onNavigateTab('quest');
              }}
              className="font-display mt-3 min-h-[36px] w-full border border-[var(--sys-border-inner)] bg-black/80 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
            >
              Open Daily Quest →
            </button>
          </div>

          {/* Calorie Shield & Nutrition */}
          <div className="system-subpanel flex flex-col justify-between p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                  Calorie Shield
                </span>
                <span
                  className={`font-mono-num text-xs font-bold ${
                    summary.calorieStatus.isPoisoned ? 'text-[#ff8a98]' : 'text-[var(--sys-primary-bright)]'
                  }`}
                >
                  {summary.calorieStatus.isPoisoned
                    ? `+${summary.calorieStatus.overBy} OVER`
                    : `${summary.calorieStatus.remaining} MP LEFT`}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-black">
                <div
                  className="h-full"
                  style={{
                    width: `${summary.calorieStatus.isPoisoned ? 100 : summary.calorieStatus.percentRemaining}%`,
                    backgroundColor: summary.calorieStatus.isPoisoned ? '#ff334b' : 'var(--sys-primary)',
                  }}
                />
              </div>
              <div className="mt-2.5 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Consumed Today</span>
                  <span className="font-mono-num text-[var(--sys-text)]">
                    {daily.caloriesConsumed} / {daily.calorieLimit} kcal ({daily.meals.length} meals)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">No Late-Night Raids</span>
                  <span className={daily.noLateNightRaids ? 'text-emerald-300' : 'text-[var(--sys-text-muted)]'}>
                    {daily.noLateNightRaids ? 'SEALED (+20 XP)' : 'Not Armed'}
                  </span>
                </div>
                {daily.recoveryRationActive && (
                  <div className="text-[11px] text-emerald-300">[ RECOVERY RATION ] Active Today</div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.05);
                onNavigateTab('status');
              }}
              className="font-display mt-3 min-h-[36px] w-full border border-[var(--sys-border-inner)] bg-black/80 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
            >
              Manage Shield & Meals →
            </button>
          </div>

          {/* Sleep & Fatigue Status */}
          <div className="system-subpanel flex flex-col justify-between p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <Moon className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                  Sleep & Recovery
                </span>
                <span className="font-mono-num text-xs font-bold text-[var(--sys-text)]">
                  {daily.sleepHours !== null ? `${daily.sleepHours} hrs` : 'Unlogged'}
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--sys-text)]">
                {summary.sleepBuff === 'WELL_RESTED'
                  ? '[WELL RESTED] Active — +25% XP bonus across today’s quests.'
                  : summary.sleepBuff === 'FATIGUE_DEBUFF'
                    ? '[FATIGUE DEBUFF] Active — Workout reps auto-scaled down by 30% to prevent burnout.'
                    : daily.sleepHours !== null
                      ? 'Standard recovery (6–7 hrs). Aim for 7+ hrs tonight for +25% XP.'
                      : 'No sleep logged today. Log sleep in Status to calibrate difficulty.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.05);
                onNavigateTab('status');
              }}
              className="font-display mt-3 min-h-[36px] w-full border border-[var(--sys-border-inner)] bg-black/80 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
            >
              Log Sleep in Status →
            </button>
          </div>

          {/* Consistency, Streak & Safety Net */}
          <div className="system-subpanel flex flex-col justify-between p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                  Consistency & Defense
                </span>
                <span className="font-mono-num text-xs font-bold text-[var(--sys-primary-bright)]">
                  {player.streak} {player.streak === 1 ? 'Day' : 'Days'}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                <div className="border border-[var(--sys-border-inner)] bg-black/60 px-2.5 py-1.5">
                  <div className="text-[10px] uppercase text-[var(--sys-text-muted)]">Best Streak</div>
                  <div className="font-mono-num font-bold text-[var(--sys-text)]">
                    {player.bestStreak} {player.bestStreak === 1 ? 'Day' : 'Days'}
                  </div>
                </div>
                <div className="border border-[var(--sys-border-inner)] bg-black/60 px-2.5 py-1.5">
                  <div className="text-[10px] uppercase text-[var(--sys-text-muted)]">Days Cleared</div>
                  <div className="font-mono-num font-bold text-[var(--sys-text)]">{player.totalDaysCleared}</div>
                </div>
                <div className="border border-[var(--sys-border-inner)] bg-black/60 px-2.5 py-1.5">
                  <div className="text-[10px] uppercase text-[var(--sys-text-muted)]">Immunity Potions</div>
                  <div className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
                    {player.inventory.immunityPotions}
                  </div>
                </div>
                <div className="border border-[var(--sys-border-inner)] bg-black/60 px-2.5 py-1.5">
                  <div className="text-[10px] uppercase text-[var(--sys-text-muted)]">Recovery Rations</div>
                  <div className="font-mono-num font-bold text-amber-300">{player.inventory.recoveryRations}</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.05);
                onNavigateTab('shop');
              }}
              className="font-display mt-3 min-h-[36px] w-full border border-[var(--sys-border-inner)] bg-black/80 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
            >
              Open System Shop ({player.gold.toLocaleString()} G) →
            </button>
          </div>
        </div>
      </SystemFrame>

      {/* 2. BODY & WEIGHT-LOSS TRANSFORMATION */}
      <SystemFrame
        header="[ WEIGHT TRANSFORMATION ]"
        subtitle="80 kg Starting Calibration → Shadow Monarch Target"
        showEmblem={false}
        compact
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="system-subpanel p-3">
            <div className="text-[10px] tracking-[0.16em] uppercase text-[var(--sys-text-muted)]">Start</div>
            <div className="font-mono-num mt-1 text-lg font-bold text-[var(--sys-text)]">
              {player.startWeightKg.toFixed(1)} kg
            </div>
          </div>
          <div className="system-subpanel p-3">
            <div className="text-[10px] tracking-[0.16em] uppercase text-[var(--sys-text-muted)]">Current</div>
            <div className="font-mono-num mt-1 text-lg font-bold text-[var(--sys-primary-bright)]">
              {player.currentWeightKg.toFixed(1)} kg
            </div>
          </div>
          <div className="system-subpanel p-3">
            <div className="text-[10px] tracking-[0.16em] uppercase text-[var(--sys-text-muted)]">Goal</div>
            <div className="font-mono-num mt-1 text-lg font-bold text-purple-300">
              {player.goalWeightKg.toFixed(1)} kg
            </div>
          </div>
          <div className="system-subpanel p-3">
            <div className="inline-flex items-center gap-1 text-[10px] tracking-[0.16em] uppercase text-[var(--sys-text-muted)]">
              <TrendingDown className="h-3 w-3 text-emerald-300" />
              Total Lost
            </div>
            <div
              className={`font-mono-num mt-1 text-lg font-bold ${
                summary.weightLostKg > 0 ? 'text-emerald-300' : 'text-[var(--sys-text)]'
              }`}
            >
              {summary.weightLostKg > 0 ? `-${summary.weightLostKg.toFixed(1)}` : summary.weightLostKg.toFixed(1)} kg
            </div>
          </div>
        </div>

        {/* Overall Weight Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-display tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
              Goal Completion ({summary.weightRemainingKg.toFixed(1)} kg remaining)
            </span>
            <span className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
              {summary.weightProgressPct}%
            </span>
          </div>
          <div className="h-2.5 w-full border border-[var(--sys-border-inner)] bg-black">
            <div
              className="h-full bg-[var(--sys-primary)] shadow-[0_0_12px_var(--sys-glow)] transition-all duration-300"
              style={{ width: `${summary.weightProgressPct}%` }}
            />
          </div>
        </div>

        {/* Quick Weigh-In right inside Profile */}
        <form onSubmit={handleQuickWeightSubmit} className="mt-4 flex flex-wrap items-end gap-2.5">
          <label className="min-w-[160px] flex-1 text-xs">
            <span className="font-display inline-flex items-center gap-1.5 tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
              <Scale className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
              Quick Weigh-In (kg)
            </span>
            <input
              type="number"
              step="0.1"
              min={35}
              max={250}
              value={quickWeightInput}
              onChange={(e) => setQuickWeightInput(e.target.value)}
              className="font-mono-num mt-1 min-h-[42px] w-full border border-[var(--sys-border-inner)] bg-black px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="font-display min-h-[42px] border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary-soft)]"
          >
            Update Weight
          </button>
        </form>
        {weightFeedback && (
          <p className={`mt-2 text-xs ${weightFeedback.danger ? 'text-[#ff8a98]' : 'text-emerald-300'}`}>
            {weightFeedback.text}
          </p>
        )}

        {/* Weight History Log */}
        {recentWeights.length > 0 && (
          <div className="mt-4 border-t border-[var(--sys-border-inner)] pt-3.5">
            <div className="font-display mb-2 text-[10px] font-bold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
              Recent Weigh-In Log ({weightHistory.length} recorded)
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {recentWeights.map((entry) => {
                const delta = Math.round((entry.weightKg - player.startWeightKg) * 10) / 10;
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between border border-[var(--sys-border-inner)] bg-black/60 px-3 py-1.5 text-xs"
                  >
                    <span className="font-mono-num text-[var(--sys-text-muted)]">{entry.dateKey}</span>
                    <span className="font-mono-num font-bold text-[var(--sys-text)]">
                      {entry.weightKg.toFixed(1)} kg{' '}
                      <span className={delta < 0 ? 'text-emerald-300' : 'text-[var(--sys-text-muted)]'}>
                        ({delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)})
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </SystemFrame>

      {/* 3. GATE PROGRESSION & SHADOW ARMY ROADMAP */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Gate Rank Ladder */}
        <SystemFrame
          header="[ GATE CLEARANCE ]"
          subtitle={`${summary.clearedGateCount} / ${summary.gates.length} Ranks Conquered`}
          showEmblem={false}
          compact
        >
          <div className="space-y-2">
            {summary.gates.map((g) => (
              <div
                key={g.id}
                className={`flex items-center justify-between gap-2 border px-3 py-2 text-xs ${
                  g.status === 'CLEARED'
                    ? 'border-emerald-400/50 bg-emerald-950/20'
                    : g.status === 'ACTIVE'
                      ? 'border-[var(--sys-primary)] bg-[var(--sys-primary-faint)]'
                      : 'border-[var(--sys-border-inner)] bg-black/60'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <GateRankBadge rank={g.id} size="sm" />
                  <div className="min-w-0">
                    <div className="font-display truncate text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--sys-text)]">
                      {g.id}-RANK · {g.name}
                    </div>
                    {g.lockReason && (
                      <div className="truncate text-[10px] text-[var(--sys-text-muted)]">{g.lockReason}</div>
                    )}
                  </div>
                </div>
                <span className="shrink-0 font-display text-[10px] font-bold tracking-[0.14em] uppercase">
                  {g.status === 'CLEARED' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Cleared
                    </span>
                  ) : g.status === 'ACTIVE' ? (
                    <span className="text-[var(--sys-primary-bright)]">Active</span>
                  ) : g.status === 'UNLOCKED' ? (
                    <span className="text-[var(--sys-text)]">Unlocked</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[var(--sys-text-muted)]">
                      <Lock className="h-3 w-3" /> Locked
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              systemAudio.playChime(1.05);
              onOpenGateSelector();
            }}
            className="font-display mt-3 min-h-[40px] w-full border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary-soft)]"
          >
            Open Gate Selector
          </button>
        </SystemFrame>

        {/* Shadow Army Extraction Ladder */}
        <SystemFrame
          header="[ SHADOW ARMY ]"
          subtitle={`${player.extractedShadows.length} / ${summary.bosses.length} Shadows Extracted`}
          showEmblem={false}
          compact
        >
          <div className="space-y-2">
            {summary.bosses.map(({ boss, status, kgRemaining }) => (
              <div
                key={boss.id}
                className={`flex items-center justify-between gap-2 border px-3 py-2 text-xs ${
                  status === 'EXTRACTED'
                    ? 'border-purple-400/60 bg-purple-950/25'
                    : status === 'READY'
                      ? 'border-[var(--sys-primary)] bg-[var(--sys-primary-faint)]'
                      : 'border-[var(--sys-border-inner)] bg-black/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-display truncate text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--sys-text)]">
                    {boss.soldierName}{' '}
                    <span className="font-mono-num text-[var(--sys-text-muted)]">({boss.targetWeightKg} kg)</span>
                  </div>
                  <div className="truncate text-[10px] text-[var(--sys-text-muted)]">{boss.bossName}</div>
                </div>
                <span className="shrink-0 font-display text-[10px] font-bold tracking-[0.14em] uppercase">
                  {status === 'EXTRACTED' ? (
                    <span className="inline-flex items-center gap-1 text-purple-300">
                      <Skull className="h-3.5 w-3.5" /> Arisen
                    </span>
                  ) : status === 'READY' ? (
                    <span className="text-[var(--sys-primary-bright)]">[ ARISE ] Ready</span>
                  ) : status === 'WAIT_PREV' ? (
                    <span className="text-amber-300">Extract Prev</span>
                  ) : (
                    <span className="font-mono-num text-[var(--sys-text-muted)]">-{kgRemaining.toFixed(1)} kg</span>
                  )}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              systemAudio.playChime(1.05);
              onNavigateTab('shadow');
            }}
            className="font-display mt-3 min-h-[40px] w-full border border-purple-400/70 bg-purple-950/30 text-[11px] font-bold tracking-[0.16em] uppercase text-purple-200 hover:bg-purple-900/40"
          >
            {summary.readyToExtractCount > 0 ? '[ ARISE ] Extract Defeated Shadow' : 'View Shadow Army'}
          </button>
        </SystemFrame>
      </div>

      {/* 4. CORE ATTRIBUTES, TITLES, ALARMS & ECONOMY SUMMARY */}
      <SystemFrame
        header="[ ATTRIBUTES & ARCHIVES ]"
        subtitle={`Total Power: ${summary.totalStatPower} · ${player.abilityPoints} Unallocated AP`}
        showEmblem={false}
        compact
      >
        <div className="grid gap-5 md:grid-cols-2">
          {/* Core Stats Breakdown */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--sys-text-muted)]">
                Core Stats
              </span>
              {player.abilityPoints > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(1.1);
                    onNavigateTab('status');
                  }}
                  className="font-display text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)] underline underline-offset-4"
                >
                  Spend {player.abilityPoints} AP →
                </button>
              )}
            </div>
            <div className="space-y-2.5">
              {STAT_META.map((s) => {
                const val = player.stats[s.key];
                const pct = Math.min(100, Math.round((val / maxStatVal) * 100));
                return (
                  <div key={s.key} className="system-subpanel p-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-display font-bold tracking-[0.14em] text-[var(--sys-primary-bright)]">
                          {s.key}
                        </span>{' '}
                        <span className="text-[11px] text-[var(--sys-text-muted)]">· {s.hint}</span>
                      </div>
                      <span className="font-mono-num font-bold text-[var(--sys-text)]">{val}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-black">
                      <div
                        className="h-full bg-[var(--sys-primary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Titles, Alarms & Shop Redemptions */}
          <div className="space-y-4">
            {/* Titles */}
            <div className="system-subpanel p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <Award className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                  Unlocked Titles ({player.unlockedTitles.length})
                </span>
                <span className="text-[11px] text-[var(--sys-primary-bright)]">{player.activeTitle}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {player.unlockedTitles.map((title) => (
                  <span
                    key={title}
                    className={`border px-2 py-0.5 text-[11px] ${
                      title === player.activeTitle
                        ? 'border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] text-[var(--sys-primary-bright)]'
                        : 'border-[var(--sys-border-inner)] bg-black/70 text-[var(--sys-text-muted)]'
                    }`}
                  >
                    {title}
                  </span>
                ))}
              </div>
            </div>

            {/* Alerts & Notifications Summary */}
            <div className="system-subpanel flex items-center justify-between gap-3 p-3">
              <div>
                <div className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <Bell className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                  System Alerts
                </div>
                <div className="mt-0.5 text-xs text-[var(--sys-text)]">
                  {summary.activeAlarmsCount} / {alarms.length} alarms active · Device alerts{' '}
                  {state.notificationPrefs.deviceEnabled ? 'ON' : 'OFF'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  systemAudio.playChime(1.05);
                  onOpenAlarmsModal();
                }}
                className="font-display shrink-0 min-h-[36px] border border-[var(--sys-border-inner)] bg-black px-3 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
              >
                Configure
              </button>
            </div>

            {/* Recent Shop Redemptions */}
            <div className="system-subpanel p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--sys-text-muted)]">
                  <ShoppingBag className="h-3.5 w-3.5 text-amber-300" />
                  Recent Rewards ({purchases.length})
                </span>
                <span className="font-mono-num text-xs font-bold text-amber-300">
                  {player.gold.toLocaleString()} G
                </span>
              </div>
              {purchases.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--sys-text-muted)]">
                  No rewards redeemed yet. Earn Gold from Daily Quests and redeem them in System Shop.
                </p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {purchases.slice(0, 3).map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-xs">
                      <span className="truncate text-[var(--sys-text)]">{p.itemName}</span>
                      <span className="font-mono-num shrink-0 text-amber-300">-{p.cost} G</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </SystemFrame>
    </div>
  );
};
