export type GateRankId = 'E' | 'D' | 'C' | 'A' | 'S';

export type UIThemeMode = 'normal' | 'monarch';

export type ActiveTab = 'quest' | 'status' | 'shop' | 'shadow' | 'profile';

export type StatKey = 'STR' | 'AGI' | 'VIT' | 'INT';

export type SleepBuffState = 'NONE' | 'WELL_RESTED' | 'FATIGUE_DEBUFF';

export interface GateRankConfig {
  id: GateRankId;
  name: string;
  subtitle: string;
  xpMultiplier: number;
  baseXp: number;
  baseGold: number;
  abilityPointsReward: number;
  minLevel: number;
  targets: {
    pushups: number;
    squats: number;
    walkMinutes: number;
    walkSteps: number;
    waterMl: number;
    studyMinutes: number;
    proteinGrams?: number;
  };
  notes: string;
}

export interface MealEntry {
  id: string;
  label: string;
  calories: number;
  timestamp: string;
}

export interface DailyQuestState {
  dateKey: string;
  pushups: number;
  squats: number;
  walkMinutes: number;
  walkSteps: number;
  waterMl: number;
  studyMinutes: number;
  studyEnabled: boolean;
  caloriesConsumed: number;
  calorieLimit: number;
  meals: MealEntry[];
  noLateNightRaids: boolean;
  lateNightBonusClaimed: boolean;
  sleepHours: number | null;
  recoveryRationActive: boolean;
  minimumSurvivalClaimed: boolean;
  questCompleted: boolean;
  rewardClaimed: boolean;
  randomBoxOpened: boolean;
  randomBoxReward: RandomBoxDrop | null;
}

export interface RandomBoxDrop {
  id: string;
  type: 'gold' | 'title' | 'streak_shield' | 'hud_flair';
  name: string;
  description: string;
  goldAmount?: number;
  titleValue?: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: 'leisure' | 'consumable' | 'custom';
  consumableType?: 'immunity_potion' | 'recovery_ration';
}

export interface PurchaseRecord {
  id: string;
  itemName: string;
  cost: number;
  timestamp: string;
}

export interface ShadowBoss {
  id: string;
  targetWeightKg: number;
  bossName: string;
  bossTitle: string;
  soldierName: string;
  soldierGrade: string;
  imagePath: string;
  unlocksMonarchTheme?: boolean;
  lore: string;
}

export interface WeightLogEntry {
  id: string;
  dateKey: string;
  weightKg: number;
}

export interface SystemAlarm {
  id: string;
  label: string;
  message: string;
  timeHHMM: string;
  enabled: boolean;
  lastTriggeredDate: string | null;
}

export interface PenaltyState {
  active: boolean;
  reason: string;
  durationSeconds: number;
  remainingSeconds: number;
  startedAt: number | null;
  marchCompleted: boolean;
  wallSitCompleted: boolean;
  squatsCompleted: boolean;
}

export interface PlayerProfile {
  name: string;
  heightDisplay: string;
  startWeightKg: number;
  currentWeightKg: number;
  goalWeightKg: number;
  level: number;
  xp: number;
  xpToNext: number;
  gold: number;
  streak: number;
  bestStreak: number;
  totalDaysCleared: number;
  activeGateRank: GateRankId;
  clearedGateRanks: GateRankId[];
  activeTitle: string;
  unlockedTitles: string[];
  stats: Record<StatKey, number>;
  abilityPoints: number;
  inventory: {
    immunityPotions: number;
    recoveryRations: number;
  };
  extractedShadows: string[];
  monarchThemeUnlocked: boolean;
  themeMode: UIThemeMode;
  soundEnabled: boolean;
  awakened: boolean;
  hudFlairs: string[];
}

export interface NotificationPreferences {
  deviceEnabled: boolean;
  dailyReminders: boolean;
  questProgress: boolean;
  levelUps: boolean;
  calorieWarnings: boolean;
  shadowBosses: boolean;
  penaltyAlerts: boolean;
}

export type VoicePresetId = 'anime_system' | 'architect_cold' | 'shadow_monarch';

export interface VoiceSettings {
  enabled: boolean;
  autoNarrateScreens: boolean;
  preset: VoicePresetId;
  voiceURI: string;
}

export interface SystemState {
  player: PlayerProfile;
  daily: DailyQuestState;
  penalty: PenaltyState;
  shopItems: ShopItem[];
  purchases: PurchaseRecord[];
  weightHistory: WeightLogEntry[];
  alarms: SystemAlarm[];
  notificationPrefs: NotificationPreferences;
  voiceSettings: VoiceSettings;
  pendingQuestCompleteModal: boolean;
}
