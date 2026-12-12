import React, { useCallback, useEffect } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import type { SystemState } from '../game/types';
import { calculateQuestRewards } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { systemVoice } from '../utils/voiceEngine';
import { SystemFrame } from './SystemFrame';

interface QuestCompleteModalProps {
  state: SystemState;
  autoNarrate?: boolean;
  onOpenRandomBox: () => void;
  onClaimRewards: () => void;
  onClose: () => void;
}

export const QuestCompleteModal: React.FC<QuestCompleteModalProps> = ({
  state,
  autoNarrate = false,
  onOpenRandomBox,
  onClaimRewards,
  onClose,
}) => {
  const rewards = calculateQuestRewards(state.player.activeGateRank, state.daily, 'full');
  const boxDrop = state.daily.randomBoxReward;

  const readRewardsAloud = useCallback(
    (force = true) => {
      const boxPart = state.daily.randomBoxOpened && boxDrop
        ? `Random Box opened: ${boxDrop.name}. ${boxDrop.description}`
        : 'Reward 3: Your glowing Random Box is ready to open.';
      const script = `Notification. Daily Quest, Preparing to Become Strong, has been cleared. Your rewards have arrived. Reward 1: plus ${rewards.gold} Gold. Reward 2: plus ${rewards.abilityPoints} Ability Points and plus ${rewards.xp} experience. ${boxPart}`;
      systemVoice.speak(script, { tone: 'normal', force });
    },
    [rewards.gold, rewards.abilityPoints, rewards.xp, state.daily.randomBoxOpened, boxDrop]
  );

  useEffect(() => {
    if (autoNarrate) {
      readRewardsAloud(false);
    }
    // Narrate once on modal entry
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quest Complete Rewards"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg">
        <SystemFrame
          header="[ QUEST COMPLETE ]"
          subtitle="Daily Quest: Preparing to Become Strong — Cleared"
          onReadAloud={() => readRewardsAloud(true)}
          readAloudLabel="Read Quest Complete rewards aloud"
          headerRight={
            <button
              type="button"
              aria-label="Close Quest Complete popup"
              onClick={onClose}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              <X className="h-5 w-5" />
            </button>
          }
        >
          <p className="mb-4 text-sm text-[var(--sys-text-muted)]">
            You have completed the Daily Quest. Receive your 3 System rewards:
          </p>

          <div className="space-y-3">
            {/* Reward 1: Gold */}
            <div className="system-subpanel flex items-center justify-between p-3.5">
              <div>
                <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                  Reward 1 · System Gold
                </div>
                <div className="text-xs text-[var(--sys-text-muted)]">Spendable in [ SYSTEM SHOP ]</div>
              </div>
              <div className="font-mono-num text-lg font-bold text-amber-300">+{rewards.gold} G</div>
            </div>

            {/* Reward 2: Ability Points + XP */}
            <div className="system-subpanel flex items-center justify-between p-3.5">
              <div>
                <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                  Reward 2 · Ability Points & EXP
                </div>
                <div className="text-xs text-[var(--sys-text-muted)]">
                  {rewards.modifiers.length > 0 ? rewards.modifiers.join(' · ') : 'Allocate points in [ STATUS ]'}
                </div>
              </div>
              <div className="font-mono-num text-right">
                <div className="text-lg font-bold text-[var(--sys-primary-bright)]">+{rewards.abilityPoints} AP</div>
                <div className="text-xs text-[var(--sys-text-muted)]">+{rewards.xp} EXP</div>
              </div>
            </div>

            {/* Reward 3: Interactive [ RANDOM BOX ] */}
            <div className="system-subpanel p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                  Reward 3 · [ RANDOM BOX ]
                </div>
                <Sparkles className="h-4 w-4 text-[var(--sys-primary-bright)]" />
              </div>

              {!state.daily.randomBoxOpened ? (
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playLevelUp();
                    onOpenRandomBox();
                  }}
                  className="font-display flex min-h-[52px] w-full items-center justify-center gap-2 border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-4 py-3 text-sm font-bold tracking-[0.2em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/40"
                >
                  <Gift className="h-4 w-4" />
                  <span>Open [ RANDOM BOX ]</span>
                </button>
              ) : (
                <div className="border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] p-3">
                  <div className="font-display text-sm font-bold tracking-wider text-[var(--sys-primary-bright)]">
                    {boxDrop?.name}
                  </div>
                  <p className="mt-1 text-xs text-[var(--sys-text-muted)]">{boxDrop?.description}</p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              systemAudio.playLevelUp();
              onClaimRewards();
            }}
            className="font-display mt-5 min-h-[48px] w-full border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-6 py-3 text-sm font-bold tracking-[0.2em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/40"
          >
            {state.daily.rewardClaimed ? 'Close Window' : 'Claim All Rewards'}
          </button>
        </SystemFrame>
      </div>
    </div>
  );
};
