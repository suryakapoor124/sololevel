import React, { useState } from 'react';
import { Crown, Lock, Scale, Sparkles } from 'lucide-react';
import type { ShadowBoss, SystemState, UIThemeMode } from '../game/types';
import { SHADOW_BOSSES } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { AriseSigil } from './GateRankBadge';
import { SystemFrame } from './SystemFrame';

interface ShadowArmyScreenProps {
  state: SystemState;
  onLogWeight: (weightKg: number) => { newlyDefeatedBosses: ShadowBoss[]; error?: string };
  onExtractShadow: (bossId: string) => { boss?: ShadowBoss; error?: string };
  onSetThemeMode: (mode: UIThemeMode) => void;
  onReadAloud?: () => void;
}

export const ShadowArmyScreen: React.FC<ShadowArmyScreenProps> = ({
  state,
  onLogWeight,
  onExtractShadow,
  onSetThemeMode,
  onReadAloud,
}) => {
  const [weightInput, setWeightInput] = useState(String(state.player.currentWeightKg));
  const [weightError, setWeightError] = useState('');
  const [ceremonyBoss, setCeremonyBoss] = useState<ShadowBoss | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const totalLost = Math.max(0, state.player.startWeightKg - state.player.currentWeightKg);
  const totalGoalLoss = Math.max(1, state.player.startWeightKg - state.player.goalWeightKg);
  const goalPct = Math.min(100, Math.round((totalLost / totalGoalLoss) * 100));

  const readyToExtract = SHADOW_BOSSES.filter((b, idx) => {
    const prevExtracted = idx === 0 || state.player.extractedShadows.includes(SHADOW_BOSSES[idx - 1].id);
    return (
      prevExtracted &&
      state.player.currentWeightKg <= b.targetWeightKg &&
      !state.player.extractedShadows.includes(b.id)
    );
  });

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogWeight(Number(weightInput));
    if (res.error) {
      systemAudio.playWarningPulse();
      setWeightError(res.error);
      return;
    }
    setWeightError('');
    if (res.newlyDefeatedBosses.length > 0) {
      systemAudio.playLevelUp();
    } else {
      systemAudio.playChime(1.1);
    }
  };

  const handleArise = (boss: ShadowBoss) => {
    systemAudio.playAriseEcho();
    const res = onExtractShadow(boss.id);
    if (!res.error) {
      setCeremonyBoss(boss);
    }
  };

  return (
    <>
      <SystemFrame
        header="[ SHADOW ARMY ]"
        subtitle="Every 2 kg lost defeats a Dungeon Boss and unlocks a Shadow Soldier extraction"
        stackHeaderOnMobile
        onReadAloud={onReadAloud}
        readAloudLabel="Read Shadow Army aloud"
        headerRight={
          <div className="text-left sm:text-right">
            <div className="font-display text-[10px] tracking-[0.2em] uppercase text-[var(--sys-text-muted)]">
              Extracted Soldiers
            </div>
            <div className="font-mono-num text-xl font-bold text-[var(--sys-primary-bright)] system-text-glow">
              {state.player.extractedShadows.length} / {SHADOW_BOSSES.length}
            </div>
          </div>
        }
      >
        {/* Weight Check-In & Progress */}
        <div className="system-subpanel mb-5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[var(--sys-primary-bright)]" />
              <h3 className="font-display text-sm font-bold tracking-[0.16em] uppercase text-[var(--sys-text)]">
                Dungeon Boss Weight Check-In
              </h3>
            </div>
            <span className="font-mono-num text-xs font-bold text-[var(--sys-primary-bright)]">
              {state.player.startWeightKg.toFixed(1)} kg → {state.player.currentWeightKg.toFixed(1)} kg (-
              {totalLost.toFixed(1)} kg)
            </span>
          </div>

          <div className="mt-2.5 h-2.5 w-full bg-black/80">
            <div className="h-full bg-[var(--sys-primary)] transition-all duration-300" style={{ width: `${goalPct}%` }} />
          </div>

          <form onSubmit={handleWeightSubmit} className="mt-4 flex flex-wrap items-center gap-2.5">
            <label htmlFor="weight-checkin" className="sr-only">
              Log current weight in kg
            </label>
            <input
              id="weight-checkin"
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => {
                setWeightInput(e.target.value);
                setWeightError('');
              }}
              className="font-mono-num min-h-[44px] w-36 border border-[var(--sys-border)] bg-black/85 px-3 py-2 text-base text-[var(--sys-text)] focus:border-[var(--sys-primary-bright)] focus:outline-none"
            />
            <button
              type="submit"
              className="font-display min-h-[44px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35"
            >
              Log Weight (kg)
            </button>
            <span className="text-xs text-[var(--sys-text-muted)]">
              Next milestone:{' '}
              {SHADOW_BOSSES.find((b) => state.player.currentWeightKg > b.targetWeightKg)?.targetWeightKg ?? 70} kg
            </span>
          </form>

          {weightError && (
            <p role="alert" className="mt-2 text-xs text-[#ff8a98]">
              {weightError}
            </p>
          )}
        </div>

        {/* Shadow Monarch Purple UI Theme Switcher (Unlocks at 70 kg / Beru) */}
        <div className="system-subpanel mb-5 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <Crown
              className={`h-5 w-5 ${
                state.player.monarchThemeUnlocked ? 'text-purple-400' : 'text-[var(--sys-text-muted)]'
              }`}
            />
            <div>
              <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-text)]">
                Shadow Monarch Violet Interface
              </div>
              <div className="text-xs text-[var(--sys-text-muted)]">
                {state.player.monarchThemeUnlocked
                  ? 'Unlocked via Ant King Beru extraction (70 kg). Switch HUD aura anytime.'
                  : 'Reach 70 kg and extract Marshal Beru to unlock the Shadow Monarch Purple UI.'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.1);
                onSetThemeMode('normal');
              }}
              className={`font-display min-h-[44px] border px-3.5 py-2 text-xs font-bold tracking-wider uppercase ${
                state.player.themeMode === 'normal'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)]'
              }`}
            >
              System Cyan
            </button>
            <button
              type="button"
              disabled={!state.player.monarchThemeUnlocked}
              onClick={() => {
                systemAudio.playAriseEcho();
                onSetThemeMode('monarch');
              }}
              className={`font-display min-h-[44px] border px-3.5 py-2 text-xs font-bold tracking-wider uppercase transition ${
                state.player.themeMode === 'monarch'
                  ? 'border-purple-400 bg-purple-600/30 text-purple-100'
                  : 'border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)] disabled:cursor-not-allowed disabled:opacity-45'
              }`}
            >
              {state.player.monarchThemeUnlocked ? 'Monarch Violet' : 'Locked (70 kg)'}
            </button>
          </div>
        </div>

        {/* Ready to Extract [ ARISE ] Callout */}
        {readyToExtract.length > 0 && (
          <div className="mb-5 border border-purple-500/80 bg-[#120424] p-4 shadow-[0_0_28px_rgba(168,85,247,0.4)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AriseSigil className="h-9 w-9 shrink-0" />
                <div>
                  <div className="font-display text-sm font-bold tracking-[0.2em] uppercase text-purple-200">
                    Shadow Extraction Available ({readyToExtract.length})
                  </div>
                  <p className="text-xs text-purple-300/85">
                    {readyToExtract.map((b) => b.bossName).join(', ')} defeated. Command their shadow to rise.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleArise(readyToExtract[0])}
                className="arise-button-glow font-display min-h-[48px] border border-purple-400 bg-black px-6 py-2.5 text-base font-bold tracking-[0.28em] uppercase text-purple-200 transition hover:bg-purple-950/70"
              >
                [ ARISE ]
              </button>
            </div>
          </div>
        )}

        {/* Boss & Shadow Soldier Trophy Gallery */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SHADOW_BOSSES.map((boss, idx) => {
            const prevBoss = idx > 0 ? SHADOW_BOSSES[idx - 1] : null;
            const prevExtracted = !prevBoss || state.player.extractedShadows.includes(prevBoss.id);
            const defeated = state.player.currentWeightKg <= boss.targetWeightKg && prevExtracted;
            const extracted = state.player.extractedShadows.includes(boss.id);
            const isInfantry = boss.id === 'kasaka';

            return (
              <article
                key={boss.id}
                className={`relative flex flex-col justify-between overflow-hidden border transition ${
                  extracted
                    ? 'border-purple-400/75 bg-[#090314] shadow-[0_0_22px_rgba(168,85,247,0.28)]'
                    : defeated
                      ? 'border-purple-500/80 bg-black'
                      : 'border-[var(--sys-border-inner)] bg-black/80'
                }`}
              >
                {/* Visual Portrait */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
                  {!failedImages[boss.id] ? (
                    <img
                      src={boss.imagePath}
                      alt={`${boss.soldierName} — extracted from ${boss.bossName}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [boss.id]: true }))}
                      className={`h-full w-full object-cover object-top transition duration-300 ${
                        extracted
                          ? 'opacity-100'
                          : defeated
                            ? 'opacity-65 brightness-75'
                            : 'opacity-25 grayscale brightness-50'
                      }`}
                      style={
                        isInfantry
                          ? {
                              WebkitMaskImage:
                                'radial-gradient(ellipse 74% 82% at 50% 54%, black 52%, transparent 98%)',
                              maskImage:
                                'radial-gradient(ellipse 74% 82% at 50% 54%, black 52%, transparent 98%)',
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-purple-950/40 to-black p-4 text-center">
                      <AriseSigil className="h-14 w-14 opacity-70" />
                      <span className="font-display mt-2 text-xs tracking-widest text-purple-300">
                        {boss.soldierName}
                      </span>
                    </div>
                  )}

                  {/* Scrim overlay for WCAG AA contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent"
                  />

                  {/* Top Weight Milestone Marker */}
                  <div className="absolute left-3 top-3 flex items-center justify-between right-3">
                    <span className="font-mono-num bg-black/80 px-2 py-0.5 text-xs font-bold text-[var(--sys-primary-bright)] border border-[var(--sys-border-inner)]">
                      {boss.targetWeightKg} kg
                    </span>
                    {!defeated && !extracted && <Lock className="h-4 w-4 text-slate-400" />}
                    {extracted && <Sparkles className="h-4 w-4 text-purple-300" />}
                  </div>

                  {/* Bottom Text Overlay */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="font-mono-num text-[10px] tracking-[0.18em] uppercase text-purple-300">
                      {extracted
                        ? boss.soldierGrade
                        : defeated
                          ? 'BOSS DEFEATED'
                          : !prevExtracted
                            ? `EXTRACT ${prevBoss?.soldierName.toUpperCase()} FIRST`
                            : 'DUNGEON LOCKED'}
                    </div>
                    <h4 className="font-display mt-0.5 text-lg font-bold tracking-[0.12em] uppercase text-white">
                      {extracted ? boss.soldierName : boss.bossName}
                    </h4>
                    <p className="text-xs text-slate-300">
                      {extracted ? `Defeated ${boss.bossName}` : `Reward: Extract ${boss.soldierName}`}
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="border-t border-[var(--sys-border-inner)] p-3">
                  {extracted ? (
                    <p className="text-xs leading-relaxed text-purple-200/85">{boss.lore}</p>
                  ) : defeated ? (
                    <button
                      type="button"
                      onClick={() => handleArise(boss)}
                      className="arise-button-glow font-display flex min-h-[44px] w-full items-center justify-center gap-2 border border-purple-400 bg-purple-950/60 px-4 py-2 text-sm font-bold tracking-[0.26em] uppercase text-purple-100 transition hover:bg-purple-900/80"
                    >
                      <span>[ ARISE ]</span>
                    </button>
                  ) : !prevExtracted && prevBoss ? (
                    <div className="font-mono-num text-xs text-[var(--sys-text-muted)]">
                      Locked: Extract {prevBoss.soldierName} ({prevBoss.targetWeightKg} kg) first
                    </div>
                  ) : (
                    <div className="font-mono-num text-xs text-[var(--sys-text-muted)]">
                      Lose {(state.player.currentWeightKg - boss.targetWeightKg).toFixed(1)} kg more to challenge
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </SystemFrame>

      {/* Dramatic [ ARISE ] Extraction Ceremony Overlay */}
      {ceremonyBoss && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Shadow Extraction: ${ceremonyBoss.soldierName}`}
          data-system-theme="monarch"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md">
            <SystemFrame
              header="[ SHADOW EXTRACTION ]"
              subtitle="Command Accepted — ARISE"
            >
              <div className="space-y-4 text-center">
                <div className="mx-auto flex justify-center">
                  <AriseSigil className="h-14 w-14" />
                </div>
                <div className="font-display text-2xl font-bold tracking-[0.22em] uppercase text-purple-200 system-text-glow">
                  {ceremonyBoss.soldierName} HAS RISEN
                </div>
                <p className="text-xs leading-relaxed text-purple-200/85">{ceremonyBoss.lore}</p>
                <div className="font-mono-num border border-purple-400/50 bg-purple-950/40 px-3 py-2 text-xs text-purple-200">
                  +300 Gold · +3 Ability Points
                  {ceremonyBoss.unlocksMonarchTheme && ' · SHADOW MONARCH PURPLE UI UNLOCKED!'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(1.2);
                    setCeremonyBoss(null);
                  }}
                  className="font-display min-h-[48px] w-full border border-purple-400 bg-purple-900/40 px-5 py-3 text-sm font-bold tracking-[0.2em] uppercase text-purple-100 hover:bg-purple-800/60"
                >
                  Add To Shadow Army
                </button>
              </div>
            </SystemFrame>
          </div>
        </div>
      )}
    </>
  );
};
