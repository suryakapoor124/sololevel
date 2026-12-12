/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Bell, Flame, ShieldCheck, ShoppingBag, Skull, Square, UserCircle2, Volume2, VolumeX, ClipboardList, X } from 'lucide-react';
import type { ActiveTab, GateRankId, NotificationPreferences, PenaltyState, StatKey, SystemAlarm, SystemState, UIThemeMode } from './game/types';
import {
  activateRecoveryRation,
  allocateAbilityPoint,
  buildScreenNarration,
  claimMinimumSurvival,
  claimQuestCompleteRewards,
  createInitialState,
  deleteMeal,
  deleteShopItem,
  deriveHunterRankBadge,
  derivePlayerJob,
  escapePenaltyZone,
  evaluateDailyChecklist,
  extractShadowBoss,
  formatCountdownHHMMSS,
  GATE_RANKS,
  getCalorieShieldStatus,
  getLocalDateKey,
  getSecondsUntilMidnight,
  getSleepBuffState,
  loadSystemState,
  logMeal,
  logPlayerWeight,
  logSleepHours,
  openDailyRandomBox,
  processDayRollover,
  purchaseShopItem,
  saveSystemState,
  selectGateRank,
  SHADOW_BOSSES,
  toggleNoLateNightRaids,
  updateDailyProgress,
  updatePlayerProfile,
  upsertShopItem,
} from './game/systemEngine';
import { systemAudio } from './utils/audioEngine';
import { sendDeviceNotification, type NotificationCategory } from './utils/notificationEngine';
import { systemVoice } from './utils/voiceEngine';
import { DailyQuestScreen } from './components/DailyQuestScreen';
import { GateRankBadge, SystemExclamationEmblem } from './components/GateRankBadge';
import { GateRankModal } from './components/GateRankModal';
import { ManaParticles } from './components/ManaParticles';
import { OnboardingAwakening } from './components/OnboardingAwakening';
import { PenaltyQuestScreen } from './components/PenaltyQuestScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ProximityPushupModal } from './components/ProximityPushupModal';
import { QuestCompleteModal } from './components/QuestCompleteModal';
import { ShadowArmyScreen } from './components/ShadowArmyScreen';
import { StatusScreen } from './components/StatusScreen';
import { SystemAlarmsModal } from './components/SystemAlarmsModal';
import { SystemFrame } from './components/SystemFrame';
import { SystemShopScreen } from './components/SystemShopScreen';
import { WalkTrackerModal } from './components/WalkTrackerModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function getInitialAppState(): SystemState {
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const loaded = loadSystemState();
  if (autostart && !loaded.player.awakened) {
    return createInitialState(getLocalDateKey(), true);
  }
  return loaded;
}

interface InAppNotification {
  id: string;
  title: string;
  message: string;
  danger?: boolean;
}

export default function App() {
  const [state, setState] = useState<SystemState>(() => getInitialAppState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('quest');
  const [secondsToMidnight, setSecondsToMidnight] = useState<number>(() => getSecondsUntilMidnight());

  const [showGateModal, setShowGateModal] = useState(false);
  const [showProximityModal, setShowProximityModal] = useState(false);
  const [showWalkModal, setShowWalkModal] = useState(false);
  const [showAlarmsModal, setShowAlarmsModal] = useState(false);
  const [activeAlarmOverlay, setActiveAlarmOverlay] = useState<SystemAlarm | null>(null);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [deferredInstall, setDeferredInstall] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState<boolean>(() => systemVoice.isSpeaking());

  const prefsRef = useRef<NotificationPreferences>(state.notificationPrefs);
  prefsRef.current = state.notificationPrefs;

  const stateRef = useRef<SystemState>(state);
  stateRef.current = state;

  const secondsRef = useRef<number>(secondsToMidnight);
  secondsRef.current = secondsToMidnight;

  const prevTabRef = useRef<ActiveTab>(activeTab);

  const speakScreen = useCallback((tab: ActiveTab, force = false) => {
    const narration = buildScreenNarration(tab, stateRef.current, secondsRef.current);
    systemVoice.speak(narration.text, {
      tone: narration.tone,
      force,
    });
  }, []);

  const notifyEvent = useCallback(
    (
      category: NotificationCategory | 'always',
      title: string,
      message: string,
      opts?: { danger?: boolean; forceDevice?: boolean; voiceText?: string; skipVoice?: boolean }
    ) => {
      const prefs = prefsRef.current;
      if (category !== 'always' && !prefs[category]) return;

      const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setNotifications((prev) => [{ id, title, message, danger: opts?.danger }, ...prev].slice(0, 3));
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 4800);

      if (!opts?.skipVoice) {
        const spoken = opts?.voiceText ?? `${opts?.danger ? 'Warning.' : 'Notification.'} ${title}. ${message}`;
        systemVoice.speak(spoken, {
          tone: opts?.danger ? 'warning' : 'normal',
          withAura: true,
        });
      }

      if (prefs.deviceEnabled || opts?.forceDevice) {
        sendDeviceNotification(`[ ! ] ${title}`, message, {
          tag: category,
          vibrate: opts?.danger ? [120, 60, 120] : [50, 30, 50],
        }).catch(() => {});
      }
    },
    []
  );

  // Sync audio & anime voice preferences and persist state offline in localStorage
  useEffect(() => {
    systemAudio.setEnabled(state.player.soundEnabled);
    systemVoice.configure(state.voiceSettings, state.player.soundEnabled);
    saveSystemState(state);
  }, [state]);

  // Track active speech state for instant top-bar Stop Voice control
  useEffect(() => {
    return systemVoice.subscribeState(() => {
      setIsVoiceSpeaking(systemVoice.isSpeaking());
    });
  }, []);

  // Auto-narrate important info aloud when user switches System windows
  useEffect(() => {
    if (prevTabRef.current === activeTab) return;
    prevTabRef.current = activeTab;
    const curr = stateRef.current;
    if (
      !curr.player.awakened ||
      curr.penalty.active ||
      !curr.player.soundEnabled ||
      !curr.voiceSettings.enabled ||
      !curr.voiceSettings.autoNarrateScreens
    ) {
      return;
    }
    speakScreen(activeTab, false);
  }, [activeTab, speakScreen]);

  // Listen for PWA installability on offline smartphone browsers
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredInstall(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // 1-second local clock for Midnight Countdown, Midnight Rollover, and Scheduled Offline Alarms
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setSecondsToMidnight(getSecondsUntilMidnight(now));

      const todayKey = getLocalDateKey(now);
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      setState((prev) => {
        let next = prev;

        // Automatic midnight rollover
        if (prev.player.awakened && prev.daily.dateKey !== todayKey) {
          const rolled = processDayRollover(prev, todayKey);
          next = rolled.state;
          if (rolled.outcome === 'shielded') {
            notifyEvent('penaltyAlerts', 'STREAK SHIELD USED', '[ IMMUNITY POTION ] automatically protected your streak overnight.');
          } else if (rolled.outcome === 'penalty') {
            notifyEvent('penaltyAlerts', 'PENALTY QUEST', 'Daily Quest missed before midnight. Penalty Zone engaged.', { danger: true });
          }
        }

        // Check local offline scheduled alarms
        const dueAlarm = next.alarms.find(
          (a) => a.enabled && a.timeHHMM === hhmm && a.lastTriggeredDate !== todayKey
        );
        if (dueAlarm && next.player.awakened && !next.penalty.active) {
          systemAudio.playChime(1.18);
          systemAudio.vibrate([80, 50, 80]);
          setActiveAlarmOverlay(dueAlarm);
          notifyEvent('dailyReminders', dueAlarm.label.toUpperCase(), dueAlarm.message);
          next = {
            ...next,
            alarms: next.alarms.map((a) =>
              a.id === dueAlarm.id ? { ...a, lastTriggeredDate: todayKey } : a
            ),
          };
        }

        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [notifyEvent]);

  const visualTheme: 'normal' | 'monarch' | 'penalty' = state.penalty.active
    ? 'penalty'
    : state.player.themeMode === 'monarch' && state.player.monarchThemeUnlocked
      ? 'monarch'
      : 'normal';

  const handleAwakeningComplete = (cfg: {
    name: string;
    startWeightKg: number;
    goalWeightKg: number;
    rank: GateRankId;
  }) => {
    setState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        name: cfg.name,
        startWeightKg: cfg.startWeightKg,
        currentWeightKg: cfg.startWeightKg,
        goalWeightKg: cfg.goalWeightKg,
        activeGateRank: cfg.rank,
        awakened: true,
      },
      weightHistory: [{ id: 'w-start', dateKey: getLocalDateKey(), weightKg: cfg.startWeightKg }],
    }));
    const rankCfg = GATE_RANKS[cfg.rank];
    systemVoice.speak(
      `Welcome, ${cfg.name}. Calibration complete at ${cfg.startWeightKg.toFixed(1)} kilograms, targeting ${cfg.goalWeightKg.toFixed(1)} kilograms. Your ${cfg.rank}-Rank Daily Quest, ${rankCfg.name}, is now active.`,
      { tone: 'normal' }
    );
  };

  const handleUpdateProgress = useCallback(
    (
      patch: Partial<{
        pushups: number;
        squats: number;
        walkMinutes: number;
        walkSteps: number;
        waterMl: number;
        studyMinutes: number;
        studyEnabled: boolean;
      }>
    ) => {
      setState((prev) => {
        const beforeCheck = evaluateDailyChecklist(prev.daily, prev.player.activeGateRank);
        const next = updateDailyProgress(prev, patch);
        const afterCheck = evaluateDailyChecklist(next.daily, next.player.activeGateRank);

        if (!beforeCheck.pushupsDone && afterCheck.pushupsDone) {
          notifyEvent('questProgress', 'OBJECTIVE CLEARED', 'Push-ups goal completed (+1 STR).');
        }
        if (!beforeCheck.squatsDone && afterCheck.squatsDone) {
          notifyEvent('questProgress', 'OBJECTIVE CLEARED', 'Squats goal completed (+1 STR).');
        }
        if (!beforeCheck.walkDone && afterCheck.walkDone) {
          notifyEvent('questProgress', 'OBJECTIVE CLEARED', 'Movement / Walk goal completed (+1 AGI).');
        }
        if (!beforeCheck.waterDone && afterCheck.waterDone) {
          notifyEvent('questProgress', 'OBJECTIVE CLEARED', 'Hydration goal completed (+1 VIT).');
        }
        if (next.daily.studyEnabled && !beforeCheck.studyDone && afterCheck.studyDone) {
          notifyEvent('questProgress', 'STUDY DUNGEON CLEARED', 'Focused revision goal completed (+1 INT & +40 XP).');
        }
        if (!prev.pendingQuestCompleteModal && next.pendingQuestCompleteModal) {
          systemAudio.playLevelUp();
          notifyEvent('levelUps', 'QUEST COMPLETE', 'Daily Quest cleared! Open your 3 rewards & [ RANDOM BOX ].', {
            skipVoice: true,
          });
        }
        return next;
      });
    },
    [notifyEvent]
  );

  const handleClaimMinimumSurvival = () => {
    setState((prev) => {
      const res = claimMinimumSurvival(prev);
      if (res.error) {
        systemAudio.playWarningPulse();
        notifyEvent('always', 'MINIMUM SURVIVAL', res.error, { danger: true });
        return prev;
      }
      systemAudio.playLevelUp();
      notifyEvent('questProgress', 'MINIMUM SURVIVAL', 'Streak saved for 50% XP. Rest up and recover.');
      return res.state;
    });
  };

  const handleClaimQuestRewards = () => {
    setState((prev) => {
      const res = claimQuestCompleteRewards(prev);
      if (res.newlyUnlockedRank) {
        notifyEvent(
          'levelUps',
          `${res.newlyUnlockedRank}-RANK GATE UNLOCKED`,
          `Cleared ${prev.player.activeGateRank}-Rank! ${res.newlyUnlockedRank}-Rank (${GATE_RANKS[res.newlyUnlockedRank].name}) is now open.`
        );
      }
      if (res.levelsGained > 0) {
        notifyEvent(
          'levelUps',
          'LEVEL UP!',
          `Reached Level ${res.state.player.level} (+${res.levelsGained * 5} Ability Points).`
        );
      } else {
        notifyEvent(
          'levelUps',
          'REWARDS CLAIMED',
          `Earned +${res.rewards.gold} Gold and +${res.rewards.xp} EXP.`
        );
      }
      return res.state;
    });
  };

  const handleSelectRank = (rankId: GateRankId) => {
    setState((prev) => {
      const res = selectGateRank(prev, rankId);
      if (res.error) {
        systemAudio.playWarningPulse();
        notifyEvent('always', 'GATE LOCKED', res.error, { danger: true });
        return prev;
      }
      notifyEvent('questProgress', 'GATE RANK UPDATED', `Switched to ${rankId}-Rank: ${GATE_RANKS[rankId].name}.`);
      return res.state;
    });
  };

  const handleInstallPWA = async () => {
    if (!deferredInstall) return;
    await deferredInstall.prompt();
    const choice = await deferredInstall.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredInstall(null);
      notifyEvent('always', 'CONSOLE INSTALLED', 'THE SYSTEM installed to device home screen for offline use.');
    }
  };

  const checklist = useMemo(
    () => evaluateDailyChecklist(state.daily, state.player.activeGateRank),
    [state.daily, state.player.activeGateRank]
  );
  const calorieStatus = useMemo(() => getCalorieShieldStatus(state.daily), [state.daily]);
  const sleepBuff = getSleepBuffState(state.daily.sleepHours);
  const job = derivePlayerJob(state.player.startWeightKg, state.player.currentWeightKg, state.player.level);
  const hunterRank = deriveHunterRankBadge(
    state.player.level,
    state.player.currentWeightKg,
    state.player.startWeightKg
  );

  // Screen 1: Onboarding Awakening
  if (!state.player.awakened) {
    return (
      <div className="relative min-h-screen bg-black">
        <ManaParticles mode="normal" />
        <OnboardingAwakening onComplete={handleAwakeningComplete} />
      </div>
    );
  }

  // Screen 6: Blood-Red Locked Penalty Quest Takeover
  if (state.penalty.active) {
    return (
      <div className="relative min-h-screen bg-black" data-system-theme="penalty">
        <ManaParticles mode="penalty" />
        <PenaltyQuestScreen
          penalty={state.penalty}
          immunityPotions={state.player.inventory.immunityPotions}
          autoNarrate={state.player.soundEnabled && state.voiceSettings.enabled && state.voiceSettings.autoNarrateScreens}
          onUpdatePenalty={(patch: Partial<PenaltyState>) =>
            setState((prev) => ({
              ...prev,
              penalty: { ...prev.penalty, ...patch },
            }))
          }
          onEscapePenalty={(usedPotion) => {
            setState((prev) => escapePenaltyZone(prev, usedPotion));
            notifyEvent(
              'penaltyAlerts',
              'PENALTY CLEARED',
              usedPotion
                ? '[ IMMUNITY POTION ] consumed. Penalty Zone bypassed.'
                : 'Penalty Zone survived! Normal System interface restored (+1 VIT).'
            );
          }}
        />
      </div>
    );
  }

  const navItems: { id: ActiveTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'quest', label: 'Daily Quest', shortLabel: 'Quest', icon: <ClipboardList className="h-5 w-5" /> },
    { id: 'status', label: 'Status', shortLabel: 'Status', icon: <Activity className="h-5 w-5" /> },
    { id: 'shop', label: 'System Shop', shortLabel: 'Shop', icon: <ShoppingBag className="h-5 w-5" /> },
    { id: 'shadow', label: 'Shadow Army', shortLabel: 'Shadows', icon: <Skull className="h-5 w-5" /> },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: <UserCircle2 className="h-5 w-5" /> },
  ];

  return (
    <div
      data-system-theme={visualTheme}
      className="relative min-h-screen bg-black text-[var(--sys-text)]"
    >
      <ManaParticles mode={visualTheme} />

      {/* Top Navigation Bar (Compact 48px mobile / 56px desktop — keeps sticky <= 13% mobile height) */}
      <header className="sticky top-0 z-30 h-12 border-b border-[var(--sys-border-inner)] bg-black/95 md:h-14">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => {
              systemAudio.playChime(1.0);
              setActiveTab('quest');
            }}
            className="font-display shrink-0 whitespace-nowrap text-sm font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] system-text-glow sm:text-base sm:tracking-[0.26em] md:text-lg"
          >
            THE SYSTEM
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav aria-label="Primary System Windows" className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(1.05);
                    setActiveTab(item.id);
                  }}
                  className={`font-display relative shrink-0 whitespace-nowrap py-1 text-xs font-semibold tracking-[0.18em] uppercase transition ${
                    active
                      ? 'text-[var(--sys-primary-bright)] system-text-glow'
                      : 'text-[var(--sys-text-muted)] hover:text-[var(--sys-text)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-[17px] left-0 right-0 h-[2px] bg-[var(--sys-primary-bright)] shadow-[0_0_8px_var(--sys-glow-strong)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Compact Action Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {isVoiceSpeaking && (
              <button
                type="button"
                aria-label="Stop System voice narration"
                onClick={() => systemVoice.stop()}
                className="font-display inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-2 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary)]/35 sm:min-h-[40px] sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
              >
                <Square className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />
                <span>Stop</span>
              </button>
            )}
            <button
              type="button"
              aria-label={state.player.soundEnabled ? 'Mute System audio' : 'Enable System audio'}
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  player: { ...prev.player, soundEnabled: !prev.player.soundEnabled },
                }))
              }
              className="flex min-h-[36px] min-w-[36px] items-center justify-center border border-[var(--sys-border-inner)] bg-black/70 text-[var(--sys-text-muted)] transition hover:border-[var(--sys-primary)] hover:text-[var(--sys-primary-bright)] sm:min-h-[40px] sm:min-w-[40px]"
            >
              {state.player.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              aria-label="System Alerts and Voice settings"
              onClick={() => {
                systemAudio.playChime(1.1);
                setShowAlarmsModal(true);
              }}
              className="font-display inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center gap-1 whitespace-nowrap border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary-soft)] sm:min-h-[40px] sm:gap-1.5 sm:px-3 sm:text-xs sm:tracking-[0.14em]"
            >
              <Bell className="h-3.5 w-3.5" />
              <span className={isVoiceSpeaking ? 'hidden sm:inline' : ''}>Alerts</span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating Holographic [ ! ] NOTIFICATION Stack */}
      {notifications.length > 0 && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed right-3 top-14 z-[60] flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 md:right-5 md:top-16"
        >
          {notifications.map((n) => (
            <div
              key={n.id}
              role="status"
              className={`animate-system-unfold pointer-events-auto flex items-start gap-2.5 border bg-black/95 px-3.5 py-2.5 shadow-[0_0_20px_var(--sys-glow)] ${
                n.danger
                  ? 'border-[#ff334b] shadow-[0_0_20px_rgba(255,51,75,0.45)]'
                  : 'border-[var(--sys-primary)]'
              }`}
            >
              <SystemExclamationEmblem danger={n.danger} size="sm" />
              <div className="min-w-0 flex-1">
                <div
                  className={`font-display text-[11px] font-bold tracking-[0.18em] uppercase ${
                    n.danger ? 'text-[#ff8a98]' : 'text-[var(--sys-primary-bright)]'
                  }`}
                >
                  [ ! ] {n.title}
                </div>
                <p className="mt-0.5 text-xs leading-snug text-[var(--sys-text)]">{n.message}</p>
              </div>
              <button
                type="button"
                aria-label={`Dismiss notification ${n.title}`}
                onClick={() => setNotifications((prev) => prev.filter((item) => item.id !== n.id))}
                className="flex h-7 w-7 shrink-0 items-center justify-center text-[var(--sys-text-muted)] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Content Grid (Full-width mobile AMOLED console; 2-column command deck on desktop) */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-5 lg:grid lg:grid-cols-[1fr_330px] lg:items-start lg:gap-6">
        {/* Primary Active System Window */}
        <div key={activeTab}>
          {activeTab === 'quest' && (
            <DailyQuestScreen
              state={state}
              secondsToMidnight={secondsToMidnight}
              onUpdateProgress={handleUpdateProgress}
              onOpenGateSelector={() => setShowGateModal(true)}
              onOpenProximityCounter={() => setShowProximityModal(true)}
              onOpenWalkTracker={() => setShowWalkModal(true)}
              onOpenStatusTab={() => setActiveTab('status')}
              onClaimMinimumSurvival={handleClaimMinimumSurvival}
              onOpenQuestComplete={() => setState((prev) => ({ ...prev, pendingQuestCompleteModal: true }))}
              onReadAloud={() => speakScreen('quest', true)}
            />
          )}

          {activeTab === 'status' && (
            <StatusScreen
              state={state}
              onAllocateStat={(stat: StatKey) => setState((prev) => allocateAbilityPoint(prev, stat))}
              onLogMeal={(label, kcal) => {
                setState((prev) => {
                  const next = logMeal(prev, label, kcal);
                  const prevCal = getCalorieShieldStatus(prev.daily);
                  const nextCal = getCalorieShieldStatus(next.daily);
                  if (!prevCal.isPoisoned && nextCal.isPoisoned) {
                    systemAudio.playWarningPulse();
                    notifyEvent(
                      'calorieWarnings',
                      'POISON DAMAGE',
                      `Calorie Shield breached by +${nextCal.overBy} kcal (-35% Daily XP).`,
                      { danger: true }
                    );
                  } else if (nextCal.remaining <= 300 && nextCal.remaining > 0) {
                    notifyEvent(
                      'calorieWarnings',
                      'CALORIE SHIELD LOW',
                      `Only ${nextCal.remaining} MP remaining today.`
                    );
                  }
                  return next;
                });
              }}
              onDeleteMeal={(mealId) => setState((prev) => deleteMeal(prev, mealId))}
              onToggleNoLateNight={() => setState((prev) => toggleNoLateNightRaids(prev))}
              onActivateRecoveryRation={() =>
                setState((prev) => {
                  const res = activateRecoveryRation(prev);
                  if (res.error) {
                    notifyEvent('always', 'ITEM UNAVAILABLE', res.error, { danger: true });
                  } else {
                    notifyEvent('calorieWarnings', 'RECOVERY RATION', 'Calorie Shield poison blocked for today.');
                  }
                  return res.state;
                })
              }
              onLogSleep={(hours) => {
                setState((prev) => logSleepHours(prev, hours));
                const buff = getSleepBuffState(hours);
                if (buff === 'WELL_RESTED') {
                  notifyEvent('calorieWarnings', 'WELL RESTED', `${hours}h sleep logged — +25% XP active all day!`);
                } else if (buff === 'FATIGUE_DEBUFF') {
                  notifyEvent('calorieWarnings', 'FATIGUE DEBUFF', `${hours}h sleep logged — workout reps reduced by 30% to prevent burnout.`);
                }
              }}
              onSelectTitle={(title) =>
                setState((prev) => ({ ...prev, player: { ...prev.player, activeTitle: title } }))
              }
              onReadAloud={() => speakScreen('status', true)}
            />
          )}

          {activeTab === 'shop' && (
            <SystemShopScreen
              state={state}
              onPurchase={(itemId) => {
                let outcome: { error?: string } = {};
                setState((prev) => {
                  const item = prev.shopItems.find((i) => i.id === itemId);
                  const res = purchaseShopItem(prev, itemId);
                  outcome = { error: res.error };
                  if (!res.error && item) {
                    notifyEvent('levelUps', 'REWARD REDEEMED', `Purchased ${item.name} for ${item.cost} Gold.`);
                  }
                  return res.state;
                });
                return outcome;
              }}
              onUpsertItem={(payload) => {
                let outcome: { error?: string } = {};
                setState((prev) => {
                  const res = upsertShopItem(prev, payload);
                  outcome = { error: res.error };
                  return res.state;
                });
                return outcome;
              }}
              onDeleteItem={(itemId) => setState((prev) => deleteShopItem(prev, itemId))}
              onActivateRecoveryRation={() => {
                let outcome: { error?: string } = {};
                setState((prev) => {
                  const res = activateRecoveryRation(prev);
                  outcome = { error: res.error };
                  if (!res.error) {
                    notifyEvent('calorieWarnings', 'RECOVERY RATION', 'Calorie Shield poison blocked for today.');
                  }
                  return res.state;
                });
                return outcome;
              }}
              onReadAloud={() => speakScreen('shop', true)}
            />
          )}

          {activeTab === 'shadow' && (
            <ShadowArmyScreen
              state={state}
              onLogWeight={(weightKg) => {
                const res = logPlayerWeight(state, weightKg);
                if (!res.error) {
                  setState(res.state);
                  if (res.newlyDefeatedBosses.length > 0) {
                    notifyEvent(
                      'shadowBosses',
                      'BOSS DEFEATED — [ ARISE ]',
                      `${res.newlyDefeatedBosses.map((b) => b.bossName).join(', ')} defeated! Tap [ ARISE ] to extract.`
                    );
                  }
                }
                return { newlyDefeatedBosses: res.newlyDefeatedBosses, error: res.error };
              }}
              onExtractShadow={(bossId) => {
                const res = extractShadowBoss(state, bossId);
                if (!res.error && res.boss) {
                  setState(res.state);
                  systemVoice.speakArise(res.boss.soldierName, Boolean(res.boss.unlocksMonarchTheme));
                  notifyEvent(
                    'shadowBosses',
                    'SHADOW EXTRACTED',
                    res.boss.unlocksMonarchTheme
                      ? `${res.boss.soldierName} joined your Shadow Army! Shadow Monarch Purple UI unlocked.`
                      : `${res.boss.soldierName} joined your Shadow Army (+300 Gold, +3 AP).`,
                    { skipVoice: true }
                  );
                }
                return { boss: res.boss, error: res.error };
              }}
              onSetThemeMode={(mode: UIThemeMode) =>
                setState((prev) => ({ ...prev, player: { ...prev.player, themeMode: mode } }))
              }
              onReadAloud={() => speakScreen('shadow', true)}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              state={state}
              secondsToMidnight={secondsToMidnight}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenGateSelector={() => setShowGateModal(true)}
              onOpenAlarmsModal={() => setShowAlarmsModal(true)}
              onUpdateProfile={(updates) => {
                const res = updatePlayerProfile(state, updates);
                if (!res.error) {
                  setState(res.state);
                  notifyEvent('always', 'PROFILE UPDATED', 'Hunter profile & System calibration saved locally.');
                }
                return { error: res.error };
              }}
              onLogWeight={(weightKg) => {
                const res = logPlayerWeight(state, weightKg);
                if (!res.error) {
                  setState(res.state);
                  if (res.newlyDefeatedBosses.length > 0) {
                    notifyEvent(
                      'shadowBosses',
                      'BOSS DEFEATED — [ ARISE ]',
                      `${res.newlyDefeatedBosses.map((b) => b.bossName).join(', ')} defeated! Tap [ ARISE ] to extract.`
                    );
                  }
                }
                return { newlyDefeatedBosses: res.newlyDefeatedBosses, error: res.error };
              }}
              onReadAloud={() => speakScreen('profile', true)}
            />
          )}
        </div>

        {/* Desktop Companion Holographic Vitals Rail */}
        <aside aria-label="Player Vitals Summary" className="mt-5 hidden lg:mt-0 lg:block">
          <SystemFrame header="[ PLAYER HUD ]" showEmblem={false} compact>
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  systemAudio.playChime(1.05);
                  setActiveTab('profile');
                }}
                className="flex w-full items-center justify-between gap-3 text-left transition hover:opacity-90"
              >
                <div>
                  <div className="font-display text-base font-bold tracking-[0.16em] text-[var(--sys-text)]">
                    {state.player.name}
                  </div>
                  <div className="text-xs text-[var(--sys-text-muted)]">
                    Lv. {state.player.level} · {job}
                  </div>
                  <div className="text-[11px] text-[var(--sys-primary-bright)]">{state.player.activeTitle}</div>
                </div>
                <GateRankBadge rank={hunterRank} size="md" />
              </button>

              {/* Key Numbers */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="system-subpanel p-3">
                  <div className="flex items-center gap-1.5 text-[10px] tracking-widest uppercase text-[var(--sys-text-muted)]">
                    <Flame className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                    <span>Streak</span>
                  </div>
                  <div className="font-mono-num mt-1 text-lg font-bold text-[var(--sys-text)]">
                    {state.player.streak} {state.player.streak === 1 ? 'Day' : 'Days'}
                  </div>
                </div>

                <div className="system-subpanel p-3">
                  <div className="text-[10px] tracking-widest uppercase text-[var(--sys-text-muted)]">Gold</div>
                  <div className="font-mono-num mt-1 text-lg font-bold text-amber-300">
                    {state.player.gold.toLocaleString()} G
                  </div>
                </div>
              </div>

              {/* Calorie Shield Quick Readout */}
              <div className="system-subpanel p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-display tracking-wider uppercase text-[var(--sys-text-muted)]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--sys-primary-bright)]" />
                    Calorie Shield
                  </span>
                  <span
                    className={`font-mono-num font-bold ${
                      calorieStatus.isPoisoned ? 'text-[#ff8a98]' : 'text-[var(--sys-primary-bright)]'
                    }`}
                  >
                    {Math.max(0, calorieStatus.remaining)} MP
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-black">
                  <div
                    className="h-full"
                    style={{
                      width: `${calorieStatus.isPoisoned ? 100 : calorieStatus.percentRemaining}%`,
                      backgroundColor: calorieStatus.isPoisoned ? '#ff334b' : 'var(--sys-primary)',
                    }}
                  />
                </div>
              </div>

              {/* Weight & Shadow Summary */}
              <div className="system-subpanel space-y-2 p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Weight Progress</span>
                  <span className="font-mono-num font-bold text-[var(--sys-text)]">
                    {state.player.currentWeightKg.toFixed(1)} / {state.player.goalWeightKg.toFixed(1)} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Daily Quest</span>
                  <span className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
                    {checklist.coreCount} / {checklist.coreTotal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Sleep Buff</span>
                  <span className="font-mono-num text-[var(--sys-text)]">
                    {sleepBuff === 'WELL_RESTED'
                      ? 'Well Rested'
                      : sleepBuff === 'FATIGUE_DEBUFF'
                        ? 'Fatigue -30%'
                        : 'Normal'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Shadow Army</span>
                  <span className="font-mono-num font-bold text-purple-300">
                    {state.player.extractedShadows.length} / {SHADOW_BOSSES.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sys-text-muted)]">Ability Points</span>
                  <span className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
                    {state.player.abilityPoints} AP
                  </span>
                </div>
              </div>

              <div className="border-t border-[var(--sys-border-inner)] pt-3 text-center">
                <div className="font-display text-[10px] tracking-[0.22em] uppercase text-[var(--sys-text-muted)]">
                  Midnight Reset
                </div>
                <div className="font-mono-num mt-0.5 text-base font-bold tracking-widest text-[var(--sys-primary-bright)]">
                  {formatCountdownHHMMSS(secondsToMidnight)}
                </div>
              </div>
            </div>
          </SystemFrame>
        </aside>
      </main>

      {/* Always-Visible Fixed Bottom System Console Footer (60px height — aggregate mobile sticky 108px / 844px = 12.8%) */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 h-[60px] border-t border-[var(--sys-border)] bg-black shadow-[0_-6px_24px_rgba(0,0,0,0.9)]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between md:px-4">
          <nav
            aria-label="System Footer Navigation"
            className="grid h-full w-full grid-cols-5 md:flex md:h-auto md:w-auto md:items-center md:gap-2"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    systemAudio.playChime(1.05);
                    setActiveTab(item.id);
                  }}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition md:min-h-[40px] md:flex-row md:gap-2 md:border md:px-3.5 ${
                    active
                      ? 'bg-[var(--sys-primary-faint)] text-[var(--sys-primary-bright)] md:border-[var(--sys-primary)] md:shadow-[0_0_12px_var(--sys-glow)]'
                      : 'text-[var(--sys-text-muted)] hover:text-[var(--sys-text)] md:border-[var(--sys-border-inner)] md:bg-black/70 md:hover:border-[var(--sys-primary)]'
                  }`}
                >
                  {item.icon}
                  <span className="font-display whitespace-nowrap text-[10px] font-semibold tracking-[0.12em] uppercase md:text-[11px]">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Desktop / Tablet Persistent Console Readout inside Fixed Footer */}
          <div className="hidden shrink-0 items-center gap-4 md:flex">
            <button
              type="button"
              onClick={() => {
                systemAudio.playChime(1.1);
                setShowGateModal(true);
              }}
              className="font-display inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-[var(--sys-border-inner)] bg-black/70 px-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)] transition hover:border-[var(--sys-primary)]"
            >
              <span>{state.player.activeGateRank}-RANK GATE</span>
            </button>
            <div className="font-mono-num whitespace-nowrap text-xs font-bold text-amber-300">
              {state.player.gold.toLocaleString()} G
            </div>
            <div className="hidden items-center gap-1.5 whitespace-nowrap border-l border-[var(--sys-border-inner)] pl-4 lg:flex">
              <span className="font-display text-[10px] tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
                Reset
              </span>
              <span className="font-mono-num text-xs font-bold tracking-widest text-[var(--sys-primary-bright)]">
                {formatCountdownHHMMSS(secondsToMidnight)}
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Screen 4: [ SELECT GATE RANK ] Modal */}
      {showGateModal && (
        <GateRankModal
          player={state.player}
          autoNarrate={state.player.soundEnabled && state.voiceSettings.enabled && state.voiceSettings.autoNarrateScreens}
          onSelect={handleSelectRank}
          onClose={() => setShowGateModal(false)}
        />
      )}

      {/* Screen 5: [ QUEST COMPLETE ] 3-Reward Popup */}
      {state.pendingQuestCompleteModal && (
        <QuestCompleteModal
          state={state}
          autoNarrate={state.player.soundEnabled && state.voiceSettings.enabled && state.voiceSettings.autoNarrateScreens}
          onOpenRandomBox={() =>
            setState((prev) => {
              const next = openDailyRandomBox(prev);
              if (next.daily.randomBoxReward) {
                systemVoice.speak(
                  `Notification. Random Box opened. You acquired ${next.daily.randomBoxReward.name}. ${next.daily.randomBoxReward.description}`,
                  { tone: 'normal' }
                );
              }
              return next;
            })
          }
          onClaimRewards={handleClaimQuestRewards}
          onClose={() => setState((prev) => ({ ...prev, pendingQuestCompleteModal: false }))}
        />
      )}

      {/* Offline Hardware: Proximity Push-Up Counter */}
      {showProximityModal && (
        <ProximityPushupModal
          currentPushups={state.daily.pushups}
          targetPushups={checklist.targets.pushups}
          onAddRep={() => handleUpdateProgress({ pushups: state.daily.pushups + 1 })}
          onClose={() => setShowProximityModal(false)}
        />
      )}

      {/* Offline Hardware: Movement & Walk Tracker */}
      {showWalkModal && (
        <WalkTrackerModal
          onCommitWalk={(mins, steps) =>
            handleUpdateProgress({
              walkMinutes: state.daily.walkMinutes + mins,
              walkSteps: state.daily.walkSteps + steps,
            })
          }
          onClose={() => setShowWalkModal(false)}
        />
      )}

      {/* Offline System Alerts Manager */}
      {showAlarmsModal && (
        <SystemAlarmsModal
          alarms={state.alarms}
          notificationPrefs={state.notificationPrefs}
          voiceSettings={state.voiceSettings}
          canInstallPWA={Boolean(deferredInstall)}
          onInstallPWA={handleInstallPWA}
          onUpdateAlarms={(alarms) => setState((prev) => ({ ...prev, alarms }))}
          onUpdateNotificationPrefs={(patch) =>
            setState((prev) => ({
              ...prev,
              notificationPrefs: { ...prev.notificationPrefs, ...patch },
            }))
          }
          onUpdateVoiceSettings={(patch) =>
            setState((prev) => ({
              ...prev,
              voiceSettings: { ...prev.voiceSettings, ...patch },
            }))
          }
          onSendTestNotification={() => {
            systemAudio.playChime(1.22);
            notifyEvent(
              'always',
              'SYSTEM NOTIFICATION',
              'App notifications are active for quests, calorie warnings, level-ups, bosses, and alarms.',
              { forceDevice: true }
            );
          }}
          onTriggerAlertPreview={(alarm) => {
            setShowAlarmsModal(false);
            systemAudio.playChime(1.18);
            systemAudio.vibrate([80, 50, 80]);
            notifyEvent('dailyReminders', alarm.label.toUpperCase(), alarm.message, { forceDevice: true });
            setActiveAlarmOverlay(alarm);
          }}
          onTriggerPenaltyDemo={() => {
            notifyEvent(
              'penaltyAlerts',
              'PENALTY QUEST: SURVIVE',
              'Normal tabs locked. Complete survival drills or timer to escape.',
              { danger: true }
            );
            setState((prev) =>
              processDayRollover(
                {
                  ...prev,
                  daily: {
                    ...prev.daily,
                    pushups: 0,
                    squats: 0,
                    walkMinutes: 0,
                    walkSteps: 0,
                    questCompleted: false,
                    minimumSurvivalClaimed: false,
                  },
                },
                getLocalDateKey(),
                { forcePenaltyIfMissed: true }
              ).state
            );
          }}
          onClose={() => setShowAlarmsModal(false)}
        />
      )}

      {/* Full-Screen Scheduled System Alert Popup */}
      {activeAlarmOverlay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="System Alert Notification"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md">
            <SystemFrame header="[ ! ] NOTIFICATION" subtitle={`Scheduled Alert · ${activeAlarmOverlay.timeHHMM}`}>
              <div className="space-y-4 text-center">
                <div className="font-display text-base font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                  {activeAlarmOverlay.label}
                </div>
                <p className="text-sm leading-relaxed text-[var(--sys-text)]">{activeAlarmOverlay.message}</p>
                <button
                  type="button"
                  onClick={() => {
                    systemAudio.playChime(1.1);
                    setActiveAlarmOverlay(null);
                  }}
                  className="font-display min-h-[48px] w-full border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-5 py-3 text-sm font-bold tracking-[0.2em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary)]/35"
                >
                  Acknowledge Alert
                </button>
              </div>
            </SystemFrame>
          </div>
        </div>
      )}
    </div>
  );
}
