import React, { useCallback, useEffect } from 'react';
import { Check, Lock, X } from 'lucide-react';
import type { GateRankId, PlayerProfile } from '../game/types';
import { GATE_RANK_ORDER, GATE_RANKS, getGateRankLockReason } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { systemVoice } from '../utils/voiceEngine';
import { GateRankBadge } from './GateRankBadge';
import { SystemFrame } from './SystemFrame';

interface GateRankModalProps {
  player: PlayerProfile;
  autoNarrate?: boolean;
  onSelect: (rank: GateRankId) => void;
  onClose: () => void;
}

export const GateRankModal: React.FC<GateRankModalProps> = ({
  player,
  autoNarrate = false,
  onSelect,
  onClose,
}) => {
  const clearedRanks = player.clearedGateRanks ?? [];

  const readGateInfoAloud = useCallback(
    (force = true) => {
      const activeCfg = GATE_RANKS[player.activeGateRank];
      const nextLocked = GATE_RANK_ORDER.find((r) => Boolean(getGateRankLockReason(player, r)));
      const nextMsg = nextLocked
        ? `Next locked gate: ${nextLocked}-Rank, ${GATE_RANKS[nextLocked].name}. ${getGateRankLockReason(player, nextLocked)}.`
        : 'All Gate Ranks from E to S are unlocked.';
      const script = `Gate Rank Selector. Currently active: ${player.activeGateRank}-Rank, ${activeCfg.name}, with ${clearedRanks.length} of 5 gates cleared. ${nextMsg}`;
      systemVoice.speak(script, { tone: 'normal', force });
    },
    [player, clearedRanks.length]
  );

  useEffect(() => {
    if (autoNarrate) {
      readGateInfoAloud(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select Gate Rank"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
        <SystemFrame
          header="[ SELECT GATE RANK ]"
          subtitle="Strict sequential progression — complete the previous Gate's Daily Quest to unlock the next rank"
          onReadAloud={() => readGateInfoAloud(true)}
          readAloudLabel="Read Gate Rank progression aloud"
          headerRight={
            <button
              type="button"
              aria-label="Close Gate Rank selector"
              onClick={onClose}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              <X className="h-5 w-5" />
            </button>
          }
        >
          <div className="space-y-3">
            {GATE_RANK_ORDER.map((rankId) => {
              const cfg = GATE_RANKS[rankId];
              const lockReason = getGateRankLockReason(player, rankId);
              const locked = Boolean(lockReason);
              const isSelected = player.activeGateRank === rankId;
              const isCleared = clearedRanks.includes(rankId);

              return (
                <button
                  key={rankId}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    if (locked) return;
                    systemAudio.playChime(1.15);
                    onSelect(rankId);
                    onClose();
                  }}
                  className={`flex w-full items-start gap-4 border p-4 text-left transition ${
                    locked
                      ? 'cursor-not-allowed border-slate-800 bg-black/60 opacity-55'
                      : isSelected
                        ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)]'
                        : 'border-[var(--sys-border-inner)] bg-black/75 hover:border-[var(--sys-primary)]'
                  }`}
                >
                  <GateRankBadge rank={rankId} size="md" locked={locked} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold tracking-[0.16em] text-[var(--sys-text)]">
                        {rankId}-RANK — {cfg.name}
                      </span>
                      <span className="font-mono-num text-xs font-bold text-[var(--sys-primary-bright)]">
                        {locked ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Lock className="h-3.5 w-3.5" /> Locked
                          </span>
                        ) : isSelected ? (
                          `ACTIVE · ${cfg.xpMultiplier}x XP`
                        ) : isCleared ? (
                          <span className="inline-flex items-center gap-1 text-[var(--sys-primary-bright)]">
                            <Check className="h-3.5 w-3.5" /> CLEARED · {cfg.xpMultiplier}x XP
                          </span>
                        ) : (
                          `UNLOCKED · ${cfg.xpMultiplier}x XP`
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--sys-text-muted)]">
                      {locked ? lockReason : cfg.notes}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono-num text-[11px] text-[var(--sys-text)]/90">
                      <span>Push-ups: {cfg.targets.pushups}</span>
                      <span>Squats: {cfg.targets.squats}</span>
                      <span>Walk: {cfg.targets.walkMinutes}m</span>
                      <span>Water: {(cfg.targets.waterMl / 1000).toFixed(1)}L</span>
                      <span>Base Gold: {cfg.baseGold}G</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </SystemFrame>
      </div>
    </div>
  );
};
