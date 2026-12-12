import type {
  ActiveTab,
  DailyQuestState,
  GateRankConfig,
  GateRankId,
  MealEntry,
  NotificationPreferences,
  PenaltyState,
  PlayerProfile,
  RandomBoxDrop,
  ShadowBoss,
  ShopItem,
  SleepBuffState,
  StatKey,
  SystemAlarm,
  SystemState,
  VoiceSettings,
} from './types';

export const STORAGE_KEY = 'solo_leveling_system_state_v1';

export const GATE_RANKS: Record<GateRankId, GateRankConfig> = {
  E: {
    id: 'E',
    name: 'EXAM / SURVIVAL MODE',
    subtitle: 'Zero-friction consistency calibrated for 80 kg & exam stress',
    xpMultiplier: 1.0,
    baseXp: 120,
    baseGold: 150,
    abilityPointsReward: 3,
    minLevel: 1,
    targets: {
      pushups: 5,
      squats: 10,
      walkMinutes: 15,
      walkSteps: 1800,
      waterMl: 2500,
      studyMinutes: 120,
    },
    notes: '5 Push-ups (wall/incline/normal across the whole day), 10 Squats, 15-min walk, Calorie Shield, 2.5L Water + optional Study Dungeon.',
  },
  D: {
    id: 'D',
    name: 'POST-EXAM MODE',
    subtitle: 'Steady strength & sleep discipline rebuild',
    xpMultiplier: 1.25,
    baseXp: 150,
    baseGold: 220,
    abilityPointsReward: 4,
    minLevel: 1,
    targets: {
      pushups: 15,
      squats: 25,
      walkMinutes: 25,
      walkSteps: 5000,
      waterMl: 2500,
      studyMinutes: 90,
    },
    notes: '15 Push-ups, 25 Squats, 25-min walk / 5,000 steps, Calorie Shield, 7+ hrs sleep.',
  },
  C: {
    id: 'C',
    name: 'HUNTER MODE',
    subtitle: 'Active hunter conditioning & high step volume',
    xpMultiplier: 1.5,
    baseXp: 190,
    baseGold: 300,
    abilityPointsReward: 4,
    minLevel: 1,
    targets: {
      pushups: 30,
      squats: 40,
      walkMinutes: 45,
      walkSteps: 7500,
      waterMl: 3000,
      studyMinutes: 60,
      proteinGrams: 120,
    },
    notes: '30 Push-ups, 40 Squats, 7,500 steps, Calorie Shield + Protein focus.',
  },
  A: {
    id: 'A',
    name: 'RED GATE',
    subtitle: 'High-intensity cut & zero-excuse discipline',
    xpMultiplier: 2.0,
    baseXp: 260,
    baseGold: 450,
    abilityPointsReward: 5,
    minLevel: 1,
    targets: {
      pushups: 60,
      squats: 60,
      walkMinutes: 65,
      walkSteps: 10000,
      waterMl: 3250,
      studyMinutes: 60,
      proteinGrams: 140,
    },
    notes: '60 Push-ups, 60 Squats, 10,000 steps, Strict Deficit + Zero Junk. Rare drops boosted.',
  },
  S: {
    id: 'S',
    name: 'MONARCH MODE',
    subtitle: 'Locked until Level 20 — Full Jin-Woo Protocol',
    xpMultiplier: 3.0,
    baseXp: 400,
    baseGold: 800,
    abilityPointsReward: 5,
    minLevel: 20,
    targets: {
      pushups: 100,
      squats: 100,
      walkMinutes: 90,
      walkSteps: 13000,
      waterMl: 3500,
      studyMinutes: 60,
      proteinGrams: 150,
    },
    notes: 'Full 100 Push-ups / 100 Squats / 10 km run. Unlocks at Player Level 20.',
  },
};

export const GATE_RANK_ORDER: GateRankId[] = ['E', 'D', 'C', 'A', 'S'];

export const SHADOW_BOSSES: ShadowBoss[] = [
  {
    id: 'kasaka',
    targetWeightKg: 78,
    bossName: 'Blue Venom-Fanged Kasaka',
    bossTitle: 'Subway Instant Dungeon Boss',
    soldierName: 'Shadow Infantry',
    soldierGrade: 'NORMAL GRADE',
    imagePath: '/src/assets/images/shadow_infantry_1797039711877.jpg',
    lore: 'Your first 2 kg shed proves inertia can be broken. Rise from the shadows, Infantry.',
  },
  {
    id: 'cerberus',
    targetWeightKg: 76,
    bossName: 'Cerberus, Gatekeeper of Hell',
    bossTitle: 'Demon Castle Entrance Boss',
    soldierName: 'Tank',
    soldierGrade: 'KNIGHT GRADE',
    imagePath: '/src/assets/images/shadow_tank_1797039712134.jpg',
    lore: '4 kg conquered. Raw endurance and steady walking forge an unstoppable vanguard.',
  },
  {
    id: 'igris',
    targetWeightKg: 74,
    bossName: 'Blood-Red Commander Igris',
    bossTitle: 'Job Change Quest Boss',
    soldierName: 'Igris',
    soldierGrade: 'ELITE KNIGHT GRADE',
    imagePath: '/src/assets/images/shadow_igris_1797039714296.jpg',
    lore: '6 kg defeated. Discipline replaces motivation — the Knight of Blood bends the knee.',
  },
  {
    id: 'tusk',
    targetWeightKg: 72,
    bossName: 'High Orc Shaman Kargalgan',
    bossTitle: 'Hunters Guild A-Rank Gate Boss',
    soldierName: 'Tusk',
    soldierGrade: 'GENERAL GRADE',
    imagePath: '/src/assets/images/shadow_tusk_1797039714410.jpg',
    lore: '8 kg vanquished. Mental resilience and calorie mastery command the Hymn of Gravity.',
  },
  {
    id: 'beru',
    targetWeightKg: 70,
    bossName: 'Jeju Island Ant King',
    bossTitle: 'S-Rank Raid Boss',
    soldierName: 'Beru',
    soldierGrade: 'MARSHAL GRADE',
    imagePath: '/src/assets/images/shadow_beru_1797039716168.jpg',
    unlocksMonarchTheme: true,
    lore: '10 kg obliterated. Extract Marshal Beru and awaken the Shadow Monarch Purple Interface.',
  },
];

export const DEFAULT_SHOP_ITEMS: ShopItem[] = [
  {
    id: 'anime-ep',
    name: '1 Episode of Anime / 30m Gaming',
    description: 'Guilt-free leisure block earned through discipline.',
    cost: 200,
    category: 'leisure',
  },
  {
    id: 'immunity-potion',
    name: '[ IMMUNITY POTION ]',
    description: '1-day Streak Freeze for exam mornings or sick days.',
    cost: 500,
    category: 'consumable',
    consumableType: 'immunity_potion',
  },
  {
    id: 'recovery-ration',
    name: '[ RECOVERY RATION ]',
    description: '1 guilt-free cheat meal without taking Calorie Shield poison damage.',
    cost: 1000,
    category: 'consumable',
    consumableType: 'recovery_ration',
  },
  {
    id: 'custom-gear',
    name: 'Custom Real-Life Purchase',
    description: 'A major personal reward you set for yourself.',
    cost: 5000,
    category: 'custom',
  },
];

export const DEFAULT_ALARMS: SystemAlarm[] = [
  {
    id: 'alarm-2h',
    label: 'Midnight Deadline Warning',
    message: 'Daily Quest expires in 2 hours. Complete your remaining reps or secure Minimum Survival.',
    timeHHMM: '22:00',
    enabled: true,
    lastTriggeredDate: null,
  },
  {
    id: 'alarm-water',
    label: 'Hydration & Movement Ping',
    message: 'Drink 500ml water and take a 5-minute walk to preserve your Calorie Shield.',
    timeHHMM: '15:00',
    enabled: true,
    lastTriggeredDate: null,
  },
  {
    id: 'alarm-raids',
    label: 'No Late-Night Raids Seal',
    message: 'Kitchen closes 2 hours before sleep. Protect your Vitality bonus.',
    timeHHMM: '21:30',
    enabled: false,
    lastTriggeredDate: null,
  },
];

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  deviceEnabled: true,
  dailyReminders: true,
  questProgress: true,
  levelUps: true,
  calorieWarnings: true,
  shadowBosses: true,
  penaltyAlerts: true,
};

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  enabled: true,
  autoNarrateScreens: true,
  preset: 'anime_system',
  voiceURI: '',
};

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getSecondsUntilMidnight(now: Date = new Date()): number {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

export function formatCountdownHHMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getXpToNextLevel(level: number): number {
  return Math.round(120 + (level - 1) * 45 + Math.pow(level - 1, 1.35) * 15);
}

export function derivePlayerJob(startWeightKg: number, currentWeightKg: number, level: number): string {
  const lost = Math.max(0, startWeightKg - currentWeightKg);
  if (lost >= 10 || level >= 20) return 'Shadow Monarch';
  if (lost >= 6 || level >= 12) return 'Necromancer';
  if (lost >= 4 || level >= 7) return 'Assassin';
  if (lost >= 2 || level >= 3) return 'Awakened Fighter';
  return 'None';
}

export function deriveHunterRankBadge(level: number, currentWeightKg: number, startWeightKg: number): GateRankId {
  const lost = Math.max(0, startWeightKg - currentWeightKg);
  if (level >= 20 || lost >= 10) return 'S';
  if (level >= 14 || lost >= 8) return 'A';
  if (level >= 9 || lost >= 6) return 'C';
  if (level >= 4 || lost >= 2) return 'D';
  return 'E';
}

export function getSleepBuffState(sleepHours: number | null): SleepBuffState {
  if (sleepHours === null) return 'NONE';
  if (sleepHours >= 7) return 'WELL_RESTED';
  if (sleepHours < 6) return 'FATIGUE_DEBUFF';
  return 'NONE';
}

export function getEffectiveTargets(rankId: GateRankId, sleepHours: number | null) {
  const base = GATE_RANKS[rankId].targets;
  const isFatigued = getSleepBuffState(sleepHours) === 'FATIGUE_DEBUFF';
  const factor = isFatigued ? 0.7 : 1.0;

  return {
    pushups: Math.max(1, Math.ceil(base.pushups * factor)),
    squats: Math.max(1, Math.ceil(base.squats * factor)),
    walkMinutes: Math.max(5, Math.ceil(base.walkMinutes * factor)),
    walkSteps: Math.max(500, Math.ceil(base.walkSteps * factor)),
    waterMl: base.waterMl,
    studyMinutes: base.studyMinutes,
    isFatigued,
  };
}

export function getCalorieShieldStatus(daily: DailyQuestState) {
  const remaining = daily.calorieLimit - daily.caloriesConsumed;
  const overBy = Math.max(0, daily.caloriesConsumed - daily.calorieLimit);
  const percentRemaining = Math.max(
    0,
    Math.min(100, Math.round((Math.max(0, remaining) / Math.max(1, daily.calorieLimit)) * 100))
  );
  const isPoisoned = overBy > 0 && !daily.recoveryRationActive;
  const shieldIntact = !isPoisoned;

  return {
    remaining,
    overBy,
    percentRemaining,
    isPoisoned,
    shieldIntact,
  };
}

export function isMinimumSurvivalMet(daily: DailyQuestState): boolean {
  return daily.pushups >= 1 || daily.squats >= 1 || daily.walkMinutes >= 5 || daily.walkSteps >= 500;
}

export function evaluateDailyChecklist(daily: DailyQuestState, rankId: GateRankId) {
  const targets = getEffectiveTargets(rankId, daily.sleepHours);
  const calorieStatus = getCalorieShieldStatus(daily);

  const pushupsDone = daily.pushups >= targets.pushups;
  const squatsDone = daily.squats >= targets.squats;
  const walkDone = daily.walkMinutes >= targets.walkMinutes || daily.walkSteps >= targets.walkSteps;
  const waterDone = daily.waterMl >= targets.waterMl;
  const calorieDone = calorieStatus.shieldIntact;
  const studyDone = !daily.studyEnabled || daily.studyMinutes >= targets.studyMinutes;

  const coreCount = [pushupsDone, squatsDone, walkDone, waterDone, calorieDone].filter(Boolean).length;
  const allCoreDone = pushupsDone && squatsDone && walkDone && waterDone && calorieDone;
  const minimumSurvival = isMinimumSurvivalMet(daily);

  return {
    targets,
    calorieStatus,
    pushupsDone,
    squatsDone,
    walkDone,
    waterDone,
    calorieDone,
    studyDone,
    coreCount,
    coreTotal: 5,
    allCoreDone,
    minimumSurvival,
  };
}

export function calculateQuestRewards(
  rankId: GateRankId,
  daily: DailyQuestState,
  mode: 'full' | 'survival'
): { xp: number; gold: number; abilityPoints: number; modifiers: string[] } {
  const rank = GATE_RANKS[rankId];
  const sleepBuff = getSleepBuffState(daily.sleepHours);
  const calorie = getCalorieShieldStatus(daily);
  const modifiers: string[] = [];

  let xp = rank.baseXp * rank.xpMultiplier;
  let gold = rank.baseGold;
  let abilityPoints = rank.abilityPointsReward;

  if (mode === 'survival') {
    xp *= 0.5;
    gold = Math.round(gold * 0.4);
    abilityPoints = 1;
    modifiers.push('Minimum Survival (50% XP)');
  }

  if (sleepBuff === 'WELL_RESTED') {
    xp *= 1.25;
    modifiers.push('[WELL RESTED] +25% XP');
  }

  if (calorie.isPoisoned) {
    xp *= 0.65;
    modifiers.push('Poison Damage -35% XP');
  }

  if (daily.noLateNightRaids) {
    xp += 20;
    modifiers.push('No Late-Night Raids +20 XP');
  }

  if (daily.studyEnabled && daily.studyMinutes >= rank.targets.studyMinutes) {
    xp += 40;
    gold += 50;
    modifiers.push('Study Dungeon Clear +40 XP');
  }

  return {
    xp: Math.max(10, Math.round(xp)),
    gold: Math.max(25, Math.round(gold)),
    abilityPoints,
    modifiers,
  };
}

export function rollRandomBox(rankId: GateRankId, unlockedTitles: string[], rng: () => number = Math.random): RandomBoxDrop {
  const roll = rng();
  const rareBoost = rankId === 'A' || rankId === 'S' ? 0.12 : 0;

  const candidateTitles = [
    'Exam Survivor',
    'The Disciplined',
    'Wolf Slayer',
    'Iron Will',
    'Night Watchman',
    'Arisen One',
  ].filter((t) => !unlockedTitles.includes(t));

  if (roll < 0.22 + rareBoost) {
    return {
      id: `box-shield-${Date.now()}`,
      type: 'streak_shield',
      name: '[ IMMUNITY POTION ] (Streak Shield)',
      description: 'Protects your streak for 1 missed day automatically.',
    };
  }

  if (roll < 0.48 + rareBoost && candidateTitles.length > 0) {
    const picked = candidateTitles[Math.floor(rng() * candidateTitles.length) % candidateTitles.length];
    return {
      id: `box-title-${Date.now()}`,
      type: 'title',
      name: `Rare Title: "${picked}"`,
      description: 'Equip this title on your [ STATUS ] character sheet.',
      titleValue: picked,
    };
  }

  if (roll < 0.72) {
    const bonusGold = rankId === 'A' || rankId === 'S' ? 350 : 180;
    return {
      id: `box-gold-${Date.now()}`,
      type: 'gold',
      name: `Mana Crystal Cache (+${bonusGold} Gold)`,
      description: 'Spendable immediately in the [ SYSTEM SHOP ].',
      goldAmount: bonusGold,
    };
  }

  return {
    id: `box-flair-${Date.now()}`,
    type: 'hud_flair',
    name: 'Holographic HUD Frame Overclock',
    description: 'Bonus +100 Gold & unlocked System Crest resonance.',
    goldAmount: 100,
  };
}

export function createEmptyDailyState(dateKey: string): DailyQuestState {
  return {
    dateKey,
    pushups: 0,
    squats: 0,
    walkMinutes: 0,
    walkSteps: 0,
    waterMl: 0,
    studyMinutes: 0,
    studyEnabled: true,
    caloriesConsumed: 0,
    calorieLimit: 1900,
    meals: [],
    noLateNightRaids: false,
    lateNightBonusClaimed: false,
    sleepHours: null,
    recoveryRationActive: false,
    minimumSurvivalClaimed: false,
    questCompleted: false,
    rewardClaimed: false,
    randomBoxOpened: false,
    randomBoxReward: null,
  };
}

export function createInitialPenaltyState(): PenaltyState {
  return {
    active: false,
    reason: '',
    durationSeconds: 300,
    remainingSeconds: 300,
    startedAt: null,
    marchCompleted: false,
    wallSitCompleted: false,
    squatsCompleted: false,
  };
}

export function createInitialState(dateKey: string = getLocalDateKey(), autoAwakened = false): SystemState {
  const player: PlayerProfile = {
    name: 'JIN-WOO',
    heightDisplay: `5'8"`,
    startWeightKg: 80.0,
    currentWeightKg: 80.0,
    goalWeightKg: 70.0,
    level: 1,
    xp: 0,
    xpToNext: getXpToNextLevel(1),
    gold: 250,
    streak: 1,
    bestStreak: 1,
    totalDaysCleared: 0,
    activeGateRank: 'E',
    clearedGateRanks: [],
    activeTitle: 'Weakest Hunter',
    unlockedTitles: ['Weakest Hunter', 'Exam Survivor'],
    stats: {
      STR: 10,
      AGI: 10,
      VIT: 10,
      INT: 10,
    },
    abilityPoints: 5,
    inventory: {
      immunityPotions: 1,
      recoveryRations: 0,
    },
    extractedShadows: [],
    monarchThemeUnlocked: false,
    themeMode: 'normal',
    soundEnabled: true,
    awakened: autoAwakened,
    hudFlairs: [],
  };

  return {
    player,
    daily: createEmptyDailyState(dateKey),
    penalty: createInitialPenaltyState(),
    shopItems: DEFAULT_SHOP_ITEMS.map((item) => ({ ...item })),
    purchases: [],
    weightHistory: [
      {
        id: 'w-init',
        dateKey,
        weightKg: 80.0,
      },
    ],
    alarms: DEFAULT_ALARMS.map((a) => ({ ...a })),
    notificationPrefs: { ...DEFAULT_NOTIFICATION_PREFS },
    voiceSettings: { ...DEFAULT_VOICE_SETTINGS },
    pendingQuestCompleteModal: false,
  };
}

export function applyXpAndLevelUp(
  player: PlayerProfile,
  gainedXp: number
): { player: PlayerProfile; levelsGained: number } {
  let level = player.level;
  let xp = player.xp + Math.max(0, Math.round(gainedXp));
  let xpToNext = player.xpToNext;
  let abilityPoints = player.abilityPoints;
  let levelsGained = 0;

  while (xp >= xpToNext) {
    xp -= xpToNext;
    level += 1;
    levelsGained += 1;
    abilityPoints += 5;
    xpToNext = getXpToNextLevel(level);
  }

  return {
    player: {
      ...player,
      level,
      xp,
      xpToNext,
      abilityPoints,
    },
    levelsGained,
  };
}

export function allocateAbilityPoint(state: SystemState, stat: StatKey): SystemState {
  if (state.player.abilityPoints <= 0) return state;
  return {
    ...state,
    player: {
      ...state.player,
      abilityPoints: state.player.abilityPoints - 1,
      stats: {
        ...state.player.stats,
        [stat]: state.player.stats[stat] + 1,
      },
    },
  };
}

export function getPreviousGateRank(rankId: GateRankId): GateRankId | null {
  const idx = GATE_RANK_ORDER.indexOf(rankId);
  return idx > 0 ? GATE_RANK_ORDER[idx - 1] : null;
}

export function getNextGateRank(rankId: GateRankId): GateRankId | null {
  const idx = GATE_RANK_ORDER.indexOf(rankId);
  return idx >= 0 && idx < GATE_RANK_ORDER.length - 1 ? GATE_RANK_ORDER[idx + 1] : null;
}

export function getGateRankLockReason(player: PlayerProfile, rankId: GateRankId): string | null {
  if (rankId === 'E') return null;
  const rank = GATE_RANKS[rankId];
  const prevRank = getPreviousGateRank(rankId);
  const cleared = player.clearedGateRanks ?? [];

  if (prevRank && !cleared.includes(prevRank)) {
    return `Complete a full ${prevRank}-Rank Daily Quest first to unlock ${rankId}-Rank.`;
  }
  if (player.level < rank.minLevel) {
    return `${rank.id}-Rank (${rank.name}) requires Player Level ${rank.minLevel}.`;
  }
  return null;
}

export function isGateRankUnlocked(player: PlayerProfile, rankId: GateRankId): boolean {
  return getGateRankLockReason(player, rankId) === null;
}

export function selectGateRank(state: SystemState, rankId: GateRankId): { state: SystemState; error?: string } {
  const lockReason = getGateRankLockReason(state.player, rankId);
  if (lockReason) {
    return {
      state,
      error: lockReason,
    };
  }
  return {
    state: {
      ...state,
      player: {
        ...state.player,
        activeGateRank: rankId,
      },
    },
  };
}

export function logMeal(state: SystemState, label: string, calories: number): SystemState {
  const cleanCalories = Math.max(0, Math.round(calories));
  if (cleanCalories <= 0) return state;
  const entry: MealEntry = {
    id: `meal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    label: label.trim() || 'Logged Meal',
    calories: cleanCalories,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  return {
    ...state,
    daily: {
      ...state.daily,
      caloriesConsumed: state.daily.caloriesConsumed + cleanCalories,
      meals: [entry, ...state.daily.meals],
    },
  };
}

export function deleteMeal(state: SystemState, mealId: string): SystemState {
  const found = state.daily.meals.find((m) => m.id === mealId);
  if (!found) return state;
  return {
    ...state,
    daily: {
      ...state.daily,
      caloriesConsumed: Math.max(0, state.daily.caloriesConsumed - found.calories),
      meals: state.daily.meals.filter((m) => m.id !== mealId),
    },
  };
}

export function toggleNoLateNightRaids(state: SystemState): SystemState {
  const nextVal = !state.daily.noLateNightRaids;
  let vitDelta = 0;
  let claimed = state.daily.lateNightBonusClaimed;

  if (nextVal && !claimed) {
    vitDelta = 1;
    claimed = true;
  }

  return {
    ...state,
    player: {
      ...state.player,
      stats: {
        ...state.player.stats,
        VIT: state.player.stats.VIT + vitDelta,
      },
    },
    daily: {
      ...state.daily,
      noLateNightRaids: nextVal,
      lateNightBonusClaimed: claimed,
    },
  };
}

export function logSleepHours(state: SystemState, hours: number): SystemState {
  const clamped = Math.max(0, Math.min(16, Math.round(hours * 2) / 2));
  const wasWellRested = getSleepBuffState(state.daily.sleepHours) === 'WELL_RESTED';
  const nowWellRested = getSleepBuffState(clamped) === 'WELL_RESTED';
  const vitBonus = !wasWellRested && nowWellRested ? 1 : 0;

  return {
    ...state,
    player: {
      ...state.player,
      stats: {
        ...state.player.stats,
        VIT: state.player.stats.VIT + vitBonus,
      },
    },
    daily: {
      ...state.daily,
      sleepHours: clamped,
    },
  };
}

export function updateDailyProgress(
  state: SystemState,
  patch: Partial<Pick<DailyQuestState, 'pushups' | 'squats' | 'walkMinutes' | 'walkSteps' | 'waterMl' | 'studyMinutes' | 'studyEnabled'>>
): SystemState {
  const prevDaily = state.daily;
  const nextDaily: DailyQuestState = {
    ...prevDaily,
    pushups: Math.max(0, patch.pushups ?? prevDaily.pushups),
    squats: Math.max(0, patch.squats ?? prevDaily.squats),
    walkMinutes: Math.max(0, patch.walkMinutes ?? prevDaily.walkMinutes),
    walkSteps: Math.max(0, patch.walkSteps ?? prevDaily.walkSteps),
    waterMl: Math.max(0, patch.waterMl ?? prevDaily.waterMl),
    studyMinutes: Math.max(0, patch.studyMinutes ?? prevDaily.studyMinutes),
    studyEnabled: patch.studyEnabled ?? prevDaily.studyEnabled,
  };

  const prevEval = evaluateDailyChecklist(prevDaily, state.player.activeGateRank);
  const nextEval = evaluateDailyChecklist(nextDaily, state.player.activeGateRank);

  // Passive stat growth upon completing individual sub-quests for the first time today
  const stats = { ...state.player.stats };
  if ((!prevEval.pushupsDone && nextEval.pushupsDone) || (!prevEval.squatsDone && nextEval.squatsDone)) {
    stats.STR += 1;
  }
  if (!prevEval.walkDone && nextEval.walkDone) {
    stats.AGI += 1;
  }
  if (!prevEval.waterDone && nextEval.waterDone) {
    stats.VIT += 1;
  }
  if (nextDaily.studyEnabled && !prevEval.studyDone && nextEval.studyDone) {
    stats.INT += 1;
  }

  const newlyCompleted = nextEval.allCoreDone && !prevDaily.questCompleted;

  return {
    ...state,
    player: {
      ...state.player,
      stats,
    },
    daily: {
      ...nextDaily,
      questCompleted: prevDaily.questCompleted || nextEval.allCoreDone,
    },
    pendingQuestCompleteModal: state.pendingQuestCompleteModal || newlyCompleted,
  };
}

export function openDailyRandomBox(state: SystemState, rng: () => number = Math.random): SystemState {
  if (state.daily.randomBoxOpened) return state;
  const drop = rollRandomBox(state.player.activeGateRank, state.player.unlockedTitles, rng);

  const unlockedTitles = [...state.player.unlockedTitles];
  let gold = state.player.gold;
  let immunityPotions = state.player.inventory.immunityPotions;
  const hudFlairs = [...state.player.hudFlairs];

  if (drop.type === 'gold' && drop.goldAmount) {
    gold += drop.goldAmount;
  } else if (drop.type === 'streak_shield') {
    immunityPotions += 1;
  } else if (drop.type === 'title' && drop.titleValue && !unlockedTitles.includes(drop.titleValue)) {
    unlockedTitles.push(drop.titleValue);
  } else if (drop.type === 'hud_flair') {
    gold += drop.goldAmount ?? 100;
    if (!hudFlairs.includes('overclock')) hudFlairs.push('overclock');
  }

  return {
    ...state,
    player: {
      ...state.player,
      gold,
      unlockedTitles,
      hudFlairs,
      inventory: {
        ...state.player.inventory,
        immunityPotions,
      },
    },
    daily: {
      ...state.daily,
      randomBoxOpened: true,
      randomBoxReward: drop,
    },
  };
}

export function claimQuestCompleteRewards(state: SystemState): {
  state: SystemState;
  levelsGained: number;
  newlyUnlockedRank: GateRankId | null;
  rewards: ReturnType<typeof calculateQuestRewards>;
} {
  const rewards = calculateQuestRewards(state.player.activeGateRank, state.daily, 'full');
  if (state.daily.rewardClaimed) {
    return { state: { ...state, pendingQuestCompleteModal: false }, levelsGained: 0, newlyUnlockedRank: null, rewards };
  }

  const { player: leveledPlayer, levelsGained } = applyXpAndLevelUp(state.player, rewards.xp);
  const nextStreak = state.player.streak + (state.daily.minimumSurvivalClaimed ? 0 : 1);
  const prevCleared = state.player.clearedGateRanks ?? [];
  const activeRank = state.player.activeGateRank;
  const clearedGateRanks = prevCleared.includes(activeRank) ? prevCleared : [...prevCleared, activeRank];

  const nextRank = getNextGateRank(activeRank);
  const updatedPlayer: PlayerProfile = {
    ...leveledPlayer,
    gold: leveledPlayer.gold + rewards.gold,
    abilityPoints: leveledPlayer.abilityPoints + rewards.abilityPoints,
    streak: nextStreak,
    bestStreak: Math.max(leveledPlayer.bestStreak, nextStreak),
    totalDaysCleared: leveledPlayer.totalDaysCleared + 1,
    clearedGateRanks,
  };

  const newlyUnlockedRank =
    nextRank &&
    !isGateRankUnlocked(state.player, nextRank) &&
    isGateRankUnlocked(updatedPlayer, nextRank)
      ? nextRank
      : null;

  return {
    levelsGained,
    newlyUnlockedRank,
    rewards,
    state: {
      ...state,
      player: updatedPlayer,
      daily: {
        ...state.daily,
        questCompleted: true,
        rewardClaimed: true,
      },
      pendingQuestCompleteModal: false,
    },
  };
}

export function claimMinimumSurvival(state: SystemState): {
  state: SystemState;
  levelsGained: number;
  error?: string;
} {
  if (!isMinimumSurvivalMet(state.daily)) {
    return {
      state,
      levelsGained: 0,
      error: 'Complete at least 1 push-up, 1 squat, or a 5-minute walk to activate Minimum Survival.',
    };
  }
  if (state.daily.minimumSurvivalClaimed || state.daily.rewardClaimed) {
    return { state, levelsGained: 0 };
  }

  const rewards = calculateQuestRewards(state.player.activeGateRank, state.daily, 'survival');
  const { player: leveledPlayer, levelsGained } = applyXpAndLevelUp(state.player, rewards.xp);

  return {
    levelsGained,
    state: {
      ...state,
      player: {
        ...leveledPlayer,
        gold: leveledPlayer.gold + rewards.gold,
        abilityPoints: leveledPlayer.abilityPoints + rewards.abilityPoints,
        streak: leveledPlayer.streak + 1,
        bestStreak: Math.max(leveledPlayer.bestStreak, leveledPlayer.streak + 1),
      },
      daily: {
        ...state.daily,
        minimumSurvivalClaimed: true,
      },
    },
  };
}

export function processDayRollover(
  state: SystemState,
  newDateKey: string,
  options?: { forcePenaltyIfMissed?: boolean }
): { state: SystemState; outcome: 'same_day' | 'cleared' | 'shielded' | 'penalty' } {
  if (state.daily.dateKey === newDateKey && !options?.forcePenaltyIfMissed) {
    return { state, outcome: 'same_day' };
  }

  const evalPrev = evaluateDailyChecklist(state.daily, state.player.activeGateRank);
  const survived = state.daily.questCompleted || state.daily.minimumSurvivalClaimed || evalPrev.minimumSurvival;

  if (survived) {
    return {
      outcome: 'cleared',
      state: {
        ...state,
        daily: createEmptyDailyState(newDateKey),
        pendingQuestCompleteModal: false,
      },
    };
  }

  // Missed completely: check Streak Shield / Immunity Potion
  if (state.player.inventory.immunityPotions > 0 && !options?.forcePenaltyIfMissed) {
    return {
      outcome: 'shielded',
      state: {
        ...state,
        player: {
          ...state.player,
          inventory: {
            ...state.player.inventory,
            immunityPotions: state.player.inventory.immunityPotions - 1,
          },
        },
        daily: createEmptyDailyState(newDateKey),
        pendingQuestCompleteModal: false,
      },
    };
  }

  // Enter Blood-Red Penalty Zone
  return {
    outcome: 'penalty',
    state: {
      ...state,
      player: {
        ...state.player,
        streak: 0,
      },
      daily: createEmptyDailyState(newDateKey),
      penalty: {
        active: true,
        reason: 'Failure to complete Daily Quest or Minimum Survival before midnight.',
        durationSeconds: 300,
        remainingSeconds: 300,
        startedAt: null,
        marchCompleted: false,
        wallSitCompleted: false,
        squatsCompleted: false,
      },
      pendingQuestCompleteModal: false,
    },
  };
}

export function escapePenaltyZone(state: SystemState, usedImmunityPotion = false): SystemState {
  if (usedImmunityPotion && state.player.inventory.immunityPotions > 0) {
    return {
      ...state,
      player: {
        ...state.player,
        inventory: {
          ...state.player.inventory,
          immunityPotions: state.player.inventory.immunityPotions - 1,
        },
      },
      penalty: createInitialPenaltyState(),
    };
  }

  return {
    ...state,
    player: {
      ...state.player,
      streak: Math.max(1, state.player.streak),
      stats: {
        ...state.player.stats,
        VIT: state.player.stats.VIT + 1,
      },
    },
    penalty: createInitialPenaltyState(),
  };
}

export function purchaseShopItem(state: SystemState, itemId: string): { state: SystemState; error?: string } {
  const item = state.shopItems.find((i) => i.id === itemId);
  if (!item) return { state, error: 'Reward item not found.' };
  if (state.player.gold < item.cost) {
    return { state, error: `Insufficient Gold. Need ${item.cost - state.player.gold} more Gold.` };
  }

  const inventory = { ...state.player.inventory };
  if (item.consumableType === 'immunity_potion') {
    inventory.immunityPotions += 1;
  } else if (item.consumableType === 'recovery_ration') {
    inventory.recoveryRations += 1;
  }

  return {
    state: {
      ...state,
      player: {
        ...state.player,
        gold: state.player.gold - item.cost,
        inventory,
      },
      purchases: [
        {
          id: `buy-${Date.now()}`,
          itemName: item.name,
          cost: item.cost,
          timestamp: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        },
        ...state.purchases.slice(0, 19),
      ],
    },
  };
}

export function activateRecoveryRation(state: SystemState): { state: SystemState; error?: string } {
  if (state.player.inventory.recoveryRations <= 0) {
    return { state, error: 'No [ RECOVERY RATION ] in inventory. Purchase one in [ SYSTEM SHOP ].' };
  }
  if (state.daily.recoveryRationActive) {
    return { state, error: 'Recovery Ration is already active for today.' };
  }
  return {
    state: {
      ...state,
      player: {
        ...state.player,
        inventory: {
          ...state.player.inventory,
          recoveryRations: state.player.inventory.recoveryRations - 1,
        },
      },
      daily: {
        ...state.daily,
        recoveryRationActive: true,
      },
    },
  };
}

export function upsertShopItem(
  state: SystemState,
  payload: { id?: string; name: string; description: string; cost: number }
): { state: SystemState; error?: string } {
  const name = payload.name.trim();
  const cost = Math.round(payload.cost);
  if (!name) return { state, error: 'Reward name is required.' };
  if (!Number.isFinite(cost) || cost < 10) return { state, error: 'Gold cost must be at least 10.' };

  if (payload.id) {
    return {
      state: {
        ...state,
        shopItems: state.shopItems.map((item) =>
          item.id === payload.id
            ? { ...item, name, description: payload.description.trim() || item.description, cost }
            : item
        ),
      },
    };
  }

  const created: ShopItem = {
    id: `custom-${Date.now()}`,
    name,
    description: payload.description.trim() || 'Custom real-world reward.',
    cost,
    category: 'custom',
  };

  return {
    state: {
      ...state,
      shopItems: [...state.shopItems, created],
    },
  };
}

export function deleteShopItem(state: SystemState, itemId: string): SystemState {
  return {
    ...state,
    shopItems: state.shopItems.filter((i) => i.id !== itemId),
  };
}

export function logPlayerWeight(state: SystemState, weightKg: number, dateKey: string = getLocalDateKey()): {
  state: SystemState;
  newlyDefeatedBosses: ShadowBoss[];
  error?: string;
} {
  const clean = Math.round(weightKg * 10) / 10;
  if (!Number.isFinite(clean) || clean < 35 || clean > 250) {
    return { state, newlyDefeatedBosses: [], error: 'Enter a valid weight between 35 kg and 250 kg.' };
  }

  const newlyDefeatedBosses = SHADOW_BOSSES.filter(
    (boss) => clean <= boss.targetWeightKg && !state.player.extractedShadows.includes(boss.id)
  );

  const history = [
    { id: `w-${Date.now()}`, dateKey, weightKg: clean },
    ...state.weightHistory.filter((w) => w.dateKey !== dateKey),
  ].slice(0, 60);

  return {
    newlyDefeatedBosses,
    state: {
      ...state,
      player: {
        ...state.player,
        currentWeightKg: clean,
      },
      weightHistory: history,
    },
  };
}

export function extractShadowBoss(state: SystemState, bossId: string): {
  state: SystemState;
  boss?: ShadowBoss;
  error?: string;
} {
  const bossIdx = SHADOW_BOSSES.findIndex((b) => b.id === bossId);
  const boss = bossIdx >= 0 ? SHADOW_BOSSES[bossIdx] : undefined;
  if (!boss) return { state, error: 'Boss not found.' };
  if (bossIdx > 0) {
    const prevBoss = SHADOW_BOSSES[bossIdx - 1];
    if (!state.player.extractedShadows.includes(prevBoss.id)) {
      return {
        state,
        error: `Extract ${prevBoss.soldierName} (${prevBoss.targetWeightKg} kg) first before challenging ${boss.bossName}.`,
      };
    }
  }
  if (state.player.currentWeightKg > boss.targetWeightKg) {
    return { state, error: `Reach ${boss.targetWeightKg} kg or lower to defeat ${boss.bossName}.` };
  }
  if (state.player.extractedShadows.includes(boss.id)) {
    return { state, boss };
  }

  const extractedShadows = [...state.player.extractedShadows, boss.id];
  const monarchUnlocked = state.player.monarchThemeUnlocked || Boolean(boss.unlocksMonarchTheme);
  const nextTitles = [...state.player.unlockedTitles];
  if (boss.unlocksMonarchTheme && !nextTitles.includes('Shadow Monarch')) {
    nextTitles.push('Shadow Monarch');
  }

  return {
    boss,
    state: {
      ...state,
      player: {
        ...state.player,
        extractedShadows,
        monarchThemeUnlocked: monarchUnlocked,
        themeMode: boss.unlocksMonarchTheme ? 'monarch' : state.player.themeMode,
        unlockedTitles: nextTitles,
        gold: state.player.gold + 300,
        abilityPoints: state.player.abilityPoints + 3,
      },
    },
  };
}

export function parseHeightToMeters(heightDisplay: string): number {
  const cleaned = heightDisplay.trim().toLowerCase();
  const feetInches = cleaned.match(/^(\d+)\s*['’]\s*(\d+(?:\.\d+)?)\s*["”]?$/);
  if (feetInches) {
    const feet = Number(feetInches[1]);
    const inches = Number(feetInches[2]);
    if (feet >= 3 && feet <= 8 && inches >= 0 && inches < 12) {
      return (feet * 12 + inches) * 0.0254;
    }
  }
  const cmMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*cm$/);
  if (cmMatch) {
    const cm = Number(cmMatch[1]);
    if (cm >= 100 && cm <= 240) return cm / 100;
  }
  const mMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*m$/);
  if (mMatch) {
    const m = Number(mMatch[1]);
    if (m >= 1.0 && m <= 2.4) return m;
  }
  return 1.7272; // Default 5'8"
}

export function getBmiAssessment(weightKg: number, heightDisplay: string): { bmi: number; category: string } {
  const meters = parseHeightToMeters(heightDisplay);
  const bmi = Math.round((weightKg / (meters * meters)) * 10) / 10;
  let category = 'Healthy';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Healthy Range';
  else if (bmi < 30) category = 'Overweight';
  else category = 'High Risk';
  return { bmi, category };
}

export interface HunterProfileSummary {
  hunterRank: GateRankId;
  job: string;
  xpPct: number;
  bmi: number;
  bmiCategory: string;
  weightLostKg: number;
  weightRemainingKg: number;
  weightProgressPct: number;
  todayStatus: 'CLEARED' | 'SURVIVAL' | 'IN_PROGRESS' | 'AT_RISK';
  todayStatusLabel: string;
  directive: string;
  checklist: ReturnType<typeof evaluateDailyChecklist>;
  calorieStatus: ReturnType<typeof getCalorieShieldStatus>;
  sleepBuff: SleepBuffState;
  totalStatPower: number;
  gates: {
    id: GateRankId;
    name: string;
    status: 'CLEARED' | 'ACTIVE' | 'UNLOCKED' | 'LOCKED';
    lockReason: string | null;
  }[];
  clearedGateCount: number;
  bosses: {
    boss: ShadowBoss;
    status: 'EXTRACTED' | 'READY' | 'WAIT_PREV' | 'LOCKED';
    kgRemaining: number;
  }[];
  readyToExtractCount: number;
  nextBoss: ShadowBoss | null;
  activeAlarmsCount: number;
}

export function getHunterProfileSummary(state: SystemState): HunterProfileSummary {
  const { player, daily, alarms } = state;
  const hunterRank = deriveHunterRankBadge(player.level, player.currentWeightKg, player.startWeightKg);
  const job = derivePlayerJob(player.startWeightKg, player.currentWeightKg, player.level);
  const xpPct = Math.min(100, Math.round((player.xp / Math.max(1, player.xpToNext)) * 100));
  const { bmi, category: bmiCategory } = getBmiAssessment(player.currentWeightKg, player.heightDisplay);

  const totalToLose = Math.max(0.1, player.startWeightKg - player.goalWeightKg);
  const weightLostKg = Math.round((player.startWeightKg - player.currentWeightKg) * 10) / 10;
  const weightRemainingKg = Math.max(0, Math.round((player.currentWeightKg - player.goalWeightKg) * 10) / 10);
  const weightProgressPct = Math.max(0, Math.min(100, Math.round((weightLostKg / totalToLose) * 100)));

  const checklist = evaluateDailyChecklist(daily, player.activeGateRank);
  const calorieStatus = checklist.calorieStatus;
  const sleepBuff = getSleepBuffState(daily.sleepHours);

  const clearedRanks = player.clearedGateRanks ?? [];
  const gates = GATE_RANK_ORDER.map((id) => {
    const lockReason = getGateRankLockReason(player, id);
    const isCleared = clearedRanks.includes(id);
    const isActive = player.activeGateRank === id;
    let status: 'CLEARED' | 'ACTIVE' | 'UNLOCKED' | 'LOCKED' = 'LOCKED';
    if (isCleared) status = 'CLEARED';
    else if (isActive) status = 'ACTIVE';
    else if (!lockReason) status = 'UNLOCKED';
    return {
      id,
      name: GATE_RANKS[id].name,
      status,
      lockReason,
    };
  });

  const bosses = SHADOW_BOSSES.map((boss, idx) => {
    const extracted = player.extractedShadows.includes(boss.id);
    const defeated = player.currentWeightKg <= boss.targetWeightKg;
    const prevExtracted = idx === 0 || player.extractedShadows.includes(SHADOW_BOSSES[idx - 1].id);
    let status: 'EXTRACTED' | 'READY' | 'WAIT_PREV' | 'LOCKED' = 'LOCKED';
    if (extracted) status = 'EXTRACTED';
    else if (defeated && prevExtracted) status = 'READY';
    else if (defeated) status = 'WAIT_PREV';
    const kgRemaining = Math.max(0, Math.round((player.currentWeightKg - boss.targetWeightKg) * 10) / 10);
    return { boss, status, kgRemaining };
  });

  const readyToExtractCount = bosses.filter((b) => b.status === 'READY').length;
  const nextBossEntry = bosses.find((b) => b.status !== 'EXTRACTED') ?? null;

  let todayStatus: 'CLEARED' | 'SURVIVAL' | 'IN_PROGRESS' | 'AT_RISK' = 'IN_PROGRESS';
  let todayStatusLabel = 'QUEST IN PROGRESS';
  if (daily.questCompleted) {
    todayStatus = 'CLEARED';
    todayStatusLabel = 'DAILY QUEST CLEARED';
  } else if (daily.minimumSurvivalClaimed) {
    todayStatus = 'SURVIVAL';
    todayStatusLabel = 'STREAK SECURED (SURVIVAL)';
  } else if (calorieStatus.isPoisoned || (!checklist.minimumSurvival && checklist.coreCount <= 1)) {
    todayStatus = 'AT_RISK';
    todayStatusLabel = calorieStatus.isPoisoned ? 'POISON DAMAGE ACTIVE' : 'PENALTY RISK — LOG 1 REP';
  }

  let directive = 'Stay consistent—clear your remaining Daily Quest objectives before midnight to unlock the next Gate.';
  if (readyToExtractCount > 0) {
    const readyBoss = bosses.find((b) => b.status === 'READY');
    directive = `${readyBoss?.boss.bossName ?? 'Shadow Boss'} defeated! Open Shadow Army and tap [ ARISE ] to claim +300 Gold & +3 AP.`;
  } else if (calorieStatus.isPoisoned) {
    directive =
      player.inventory.recoveryRations > 0
        ? `Calorie Shield breached (+${calorieStatus.overBy} kcal). Activate a [ RECOVERY RATION ] to block XP poison.`
        : `Calorie Shield breached (+${calorieStatus.overBy} kcal). Close the kitchen for tonight and drink water to protect tomorrow.`;
  } else if (!daily.questCompleted && !daily.minimumSurvivalClaimed && !checklist.minimumSurvival) {
    directive = 'Zero-friction start: complete just 1 push-up or a 5-minute walk now to unlock Minimum Survival and protect your streak.';
  } else if (daily.sleepHours === null) {
    directive = 'Log last night’s sleep hours in Status to activate [WELL RESTED] (+25% XP) or automatic fatigue scaling.';
  } else if (!daily.questCompleted && checklist.allCoreDone) {
    directive = 'All 5 core objectives done! Open Daily Quest and claim your 3-Reward Popup & [ RANDOM BOX ].';
  } else if (daily.questCompleted && player.abilityPoints > 0) {
    directive = `Daily Quest cleared! You have ${player.abilityPoints} unallocated Ability Points waiting in Status.`;
  } else if (daily.questCompleted && nextBossEntry) {
    directive = `Today is secured! Keep your Calorie Shield intact—only ${nextBossEntry.kgRemaining.toFixed(1)} kg to defeat ${nextBossEntry.boss.bossName}.`;
  }

  const totalStatPower = player.stats.STR + player.stats.AGI + player.stats.VIT + player.stats.INT;
  const activeAlarmsCount = alarms.filter((a) => a.enabled).length;

  return {
    hunterRank,
    job,
    xpPct,
    bmi,
    bmiCategory,
    weightLostKg,
    weightRemainingKg,
    weightProgressPct,
    todayStatus,
    todayStatusLabel,
    directive,
    checklist,
    calorieStatus,
    sleepBuff,
    totalStatPower,
    gates,
    clearedGateCount: clearedRanks.length,
    bosses,
    readyToExtractCount,
    nextBoss: nextBossEntry?.boss ?? null,
    activeAlarmsCount,
  };
}

export function updatePlayerProfile(
  state: SystemState,
  updates: {
    name?: string;
    heightDisplay?: string;
    goalWeightKg?: number;
    calorieLimit?: number;
  }
): { state: SystemState; error?: string } {
  const nextName = updates.name !== undefined ? updates.name.trim().toUpperCase() : state.player.name;
  if (!nextName) return { state, error: 'Hunter name cannot be empty.' };

  const nextHeight = updates.heightDisplay !== undefined ? updates.heightDisplay.trim() : state.player.heightDisplay;
  if (!nextHeight) return { state, error: 'Enter a valid height (e.g., 5\'8" or 173 cm).' };

  const nextGoal =
    updates.goalWeightKg !== undefined ? Math.round(updates.goalWeightKg * 10) / 10 : state.player.goalWeightKg;
  if (!Number.isFinite(nextGoal) || nextGoal < 40 || nextGoal > 200) {
    return { state, error: 'Goal weight must be between 40 kg and 200 kg.' };
  }

  const nextCalLimit =
    updates.calorieLimit !== undefined ? Math.round(updates.calorieLimit) : state.daily.calorieLimit;
  if (!Number.isFinite(nextCalLimit) || nextCalLimit < 1200 || nextCalLimit > 4000) {
    return { state, error: 'Calorie Shield limit must be between 1,200 and 4,000 kcal.' };
  }

  return {
    state: {
      ...state,
      player: {
        ...state.player,
        name: nextName.slice(0, 20),
        heightDisplay: nextHeight.slice(0, 14),
        goalWeightKg: nextGoal,
      },
      daily: {
        ...state.daily,
        calorieLimit: nextCalLimit,
      },
    },
  };
}

/**
 * Generates concise, anime-accurate spoken briefings covering all important live
 * information for each major System window so the System narrates your real state aloud.
 */
export function buildScreenNarration(
  tab: ActiveTab,
  state: SystemState,
  secondsToMidnight: number = getSecondsUntilMidnight()
): { text: string; tone: 'normal' | 'warning' } {
  const { player, daily } = state;
  const summary = getHunterProfileSummary(state);
  const hoursLeft = Math.floor(secondsToMidnight / 3600);
  const minsLeft = Math.floor((secondsToMidnight % 3600) / 60);

  if (tab === 'quest') {
    const rank = GATE_RANKS[player.activeGateRank];
    const remaining: string[] = [];
    if (!summary.checklist.pushupsDone) {
      remaining.push(`${Math.max(0, summary.checklist.targets.pushups - daily.pushups)} push-ups`);
    }
    if (!summary.checklist.squatsDone) {
      remaining.push(`${Math.max(0, summary.checklist.targets.squats - daily.squats)} squats`);
    }
    if (!summary.checklist.walkDone) {
      remaining.push(`${Math.max(0, summary.checklist.targets.walkMinutes - daily.walkMinutes)} minutes of walking`);
    }
    if (!summary.checklist.waterDone) {
      const remL = Math.max(0, (summary.checklist.targets.waterMl - daily.waterMl) / 1000).toFixed(1);
      remaining.push(`${remL} liters of water`);
    }

    const timeRemainingPhrase = `${hoursLeft} ${hoursLeft === 1 ? 'hour' : 'hours'} and ${minsLeft} ${minsLeft === 1 ? 'minute' : 'minutes'}`;

    if (daily.questCompleted) {
      return {
        tone: 'normal',
        text: `Daily Quest, Preparing to Become Strong, is complete. Streak is ${player.streak} ${player.streak === 1 ? 'day' : 'days'}. Time until midnight reset: ${timeRemainingPhrase}.`,
      };
    }

    const remText =
      remaining.length > 0
        ? `Remaining targets: ${remaining.join(', ')}.`
        : 'All physical targets are complete. Open your three rewards now.';
    const warnText = summary.calorieStatus.isPoisoned
      ? `Warning: Calorie Shield breached by ${summary.calorieStatus.overBy} calories.`
      : `Time remaining until reset: ${timeRemainingPhrase}. Failure to complete the daily quest will result in a penalty.`;

    return {
      tone: summary.calorieStatus.isPoisoned ? 'warning' : 'normal',
      text: `Daily Quest: Preparing to Become Strong. ${player.activeGateRank}-Rank, ${rank.name}. ${summary.checklist.coreCount} of ${summary.checklist.coreTotal} core objectives complete. ${remText} ${warnText}`,
    };
  }

  if (tab === 'status') {
    const apText =
      player.abilityPoints > 0 ? `You have ${player.abilityPoints} unallocated ability points.` : 'All ability points are allocated.';
    const sleepText =
      summary.sleepBuff === 'WELL_RESTED'
        ? 'Well Rested buff active, plus twenty-five percent experience.'
        : summary.sleepBuff === 'FATIGUE_DEBUFF'
          ? 'Fatigue debuff active, workout targets reduced by thirty percent.'
          : 'Sleep has not been logged today.';
    const shieldText = summary.calorieStatus.isPoisoned
      ? `Warning: Calorie Shield breached by ${summary.calorieStatus.overBy} calories.`
      : `Calorie Shield intact with ${summary.calorieStatus.remaining} of ${daily.calorieLimit} mana points remaining.`;
    return {
      tone: summary.calorieStatus.isPoisoned ? 'warning' : 'normal',
      text: `Status Window. ${player.name}, Level ${player.level}, ${summary.hunterRank}-Rank Hunter. ${shieldText} Strength ${player.stats.STR}, Agility ${player.stats.AGI}, Vitality ${player.stats.VIT}, Intelligence ${player.stats.INT}. ${apText} ${sleepText}`,
    };
  }

  if (tab === 'shop') {
    return {
      tone: 'normal',
      text: `System Shop. Available balance: ${player.gold} Gold. Inventory holds ${player.inventory.immunityPotions} Immunity ${player.inventory.immunityPotions === 1 ? 'Potion' : 'Potions'} and ${player.inventory.recoveryRations} Recovery ${player.inventory.recoveryRations === 1 ? 'Ration' : 'Rations'}.`,
    };
  }

  if (tab === 'shadow') {
    const readyBoss = summary.bosses.find((b) => b.status === 'READY');
    const bossStatus = readyBoss
      ? `${readyBoss.boss.bossName} has been defeated. Command Arise to extract ${readyBoss.boss.soldierName}.`
      : summary.nextBoss
        ? `Next Dungeon Boss: ${summary.nextBoss.bossName} at ${summary.nextBoss.targetWeightKg} kilograms. Lose ${Math.max(0, player.currentWeightKg - summary.nextBoss.targetWeightKg).toFixed(1)} more kilograms to defeat them.`
        : 'All five Shadow Soldiers extracted. You reign as the Shadow Monarch.';
    return {
      tone: 'normal',
      text: `Shadow Army. ${player.extractedShadows.length} of ${SHADOW_BOSSES.length} shadows extracted. Current weight ${player.currentWeightKg.toFixed(1)} kilograms. ${bossStatus}`,
    };
  }

  // 'profile'
  return {
    tone: summary.todayStatus === 'AT_RISK' ? 'warning' : 'normal',
    text: `Hunter Profile Briefing. ${player.name}, Level ${player.level}, ${summary.hunterRank}-Rank Hunter. Current weight ${player.currentWeightKg.toFixed(1)} kilograms, BMI ${summary.bmi.toFixed(1)}, ${summary.weightLostKg.toFixed(1)} kilograms lost, ${summary.weightRemainingKg.toFixed(1)} kilograms remaining to your ${player.goalWeightKg.toFixed(1)} kilogram goal. Daily Quest is ${summary.checklist.coreCount} of ${summary.checklist.coreTotal} complete with a ${player.streak} day streak. ${summary.directive}`,
  };
}

export function loadSystemState(): SystemState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as SystemState;
    if (!parsed || !parsed.player || !parsed.daily) return createInitialState();
    const migrated: SystemState = {
      ...parsed,
      player: {
        ...parsed.player,
        clearedGateRanks: Array.isArray(parsed.player.clearedGateRanks) ? parsed.player.clearedGateRanks : [],
      },
      notificationPrefs: {
        ...DEFAULT_NOTIFICATION_PREFS,
        ...(parsed.notificationPrefs ?? {}),
      },
      voiceSettings: {
        ...DEFAULT_VOICE_SETTINGS,
        ...(parsed.voiceSettings ?? {}),
      },
    };
    const today = getLocalDateKey();
    if (migrated.daily.dateKey !== today) {
      return processDayRollover(migrated, today).state;
    }
    return migrated;
  } catch {
    return createInitialState();
  }
}

export function saveSystemState(state: SystemState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues on restricted environments
  }
}
