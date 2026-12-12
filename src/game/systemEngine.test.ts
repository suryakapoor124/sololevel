import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activateRecoveryRation,
  allocateAbilityPoint,
  calculateQuestRewards,
  claimMinimumSurvival,
  claimQuestCompleteRewards,
  createInitialState,
  deleteShopItem,
  derivePlayerJob,
  escapePenaltyZone,
  evaluateDailyChecklist,
  extractShadowBoss,
  getCalorieShieldStatus,
  getEffectiveTargets,
  getSleepBuffState,
  logMeal,
  logPlayerWeight,
  logSleepHours,
  openDailyRandomBox,
  processDayRollover,
  purchaseShopItem,
  selectGateRank,
  toggleNoLateNightRaids,
  updateDailyProgress,
  upsertShopItem,
} from './systemEngine';

test('default profile is calibrated for 80 kg 5\'8" beginner in E-Rank Exam Mode', () => {
  const state = createInitialState('2026-12-11', true);
  assert.equal(state.player.currentWeightKg, 80);
  assert.equal(state.player.heightDisplay, `5'8"`);
  assert.equal(state.player.activeGateRank, 'E');
  assert.equal(state.daily.calorieLimit, 1900);

  const targets = getEffectiveTargets('E', null);
  assert.equal(targets.pushups, 5);
  assert.equal(targets.squats, 10);
  assert.equal(targets.walkMinutes, 15);
  assert.equal(targets.waterMl, 2500);
});

test('sleep < 6h triggers FATIGUE_DEBUFF reducing physical targets by 30%, >= 7h triggers WELL_RESTED (+25% XP)', () => {
  let state = createInitialState('2026-12-11', true);

  state = logSleepHours(state, 5);
  assert.equal(getSleepBuffState(state.daily.sleepHours), 'FATIGUE_DEBUFF');
  const fatiguedTargets = getEffectiveTargets('E', state.daily.sleepHours);
  assert.equal(fatiguedTargets.pushups, 4); // ceil(5 * 0.7)
  assert.equal(fatiguedTargets.squats, 7); // ceil(10 * 0.7)
  assert.equal(fatiguedTargets.walkMinutes, 11); // ceil(15 * 0.7)

  const vitBefore = state.player.stats.VIT;
  state = logSleepHours(state, 7.5);
  assert.equal(getSleepBuffState(state.daily.sleepHours), 'WELL_RESTED');
  assert.equal(state.player.stats.VIT, vitBefore + 1);

  const wellRestedRewards = calculateQuestRewards('E', state.daily, 'full');
  assert.equal(wellRestedRewards.xp, 150); // 120 * 1.25
});

test('Calorie Shield drains on meals, triggers Poison Damage over limit, and Recovery Ration protects it', () => {
  let state = createInitialState('2026-12-11', true);
  state = logMeal(state, 'Lunch Bowl', 1200);
  assert.equal(getCalorieShieldStatus(state.daily).remaining, 700);
  assert.equal(getCalorieShieldStatus(state.daily).isPoisoned, false);

  state = logMeal(state, 'Late Pizza', 900);
  assert.equal(getCalorieShieldStatus(state.daily).overBy, 200);
  assert.equal(getCalorieShieldStatus(state.daily).isPoisoned, true);

  // Give Recovery Ration and activate it
  state = {
    ...state,
    player: { ...state.player, inventory: { ...state.player.inventory, recoveryRations: 1 } },
  };
  const activated = activateRecoveryRation(state);
  assert.equal(activated.error, undefined);
  assert.equal(getCalorieShieldStatus(activated.state.daily).isPoisoned, false);

  // No late-night raids toggle grants bonus VIT once
  const vitBefore = activated.state.player.stats.VIT;
  const toggled = toggleNoLateNightRaids(activated.state);
  assert.equal(toggled.player.stats.VIT, vitBefore + 1);
});

test('Minimum Survival rule saves streak for half XP after even 1 push-up', () => {
  let state = createInitialState('2026-12-11', true);
  const failedAttempt = claimMinimumSurvival(state);
  assert.ok(failedAttempt.error);

  state = updateDailyProgress(state, { pushups: 1 });
  const survived = claimMinimumSurvival(state);
  assert.equal(survived.error, undefined);
  assert.equal(survived.state.daily.minimumSurvivalClaimed, true);
  assert.equal(survived.state.player.streak, 2);
  assert.equal(survived.state.player.xp, 60); // 50% of 120 XP
});

test('completing Daily Quest opens 3-Reward popup, Random Box works, and Ability Points allocate cleanly', () => {
  let state = createInitialState('2026-12-11', true);
  state = updateDailyProgress(state, {
    pushups: 5,
    squats: 10,
    walkMinutes: 15,
    waterMl: 2500,
  });

  const check = evaluateDailyChecklist(state.daily, 'E');
  assert.equal(check.allCoreDone, true);
  assert.equal(state.pendingQuestCompleteModal, true);

  // Open random box deterministically (gold drop)
  state = openDailyRandomBox(state, () => 0.6);
  assert.equal(state.daily.randomBoxOpened, true);
  assert.equal(state.daily.randomBoxReward?.type, 'gold');

  const claimed = claimQuestCompleteRewards(state);
  assert.equal(claimed.state.daily.rewardClaimed, true);
  assert.equal(claimed.state.pendingQuestCompleteModal, false);
  assert.ok(claimed.state.player.level >= 2); // 120 XP levels up from Lv 1

  const apBefore = claimed.state.player.abilityPoints;
  const strBefore = claimed.state.player.stats.STR;
  const allocated = allocateAbilityPoint(claimed.state, 'STR');
  assert.equal(allocated.player.abilityPoints, apBefore - 1);
  assert.equal(allocated.player.stats.STR, strBefore + 1);
});

test('Gate Ranks unlock strictly in sequence (E -> D -> C -> A -> S) only after clearing previous Gate', () => {
  let state = createInitialState('2026-12-11', true);

  // Cannot skip to D, C, A, or S before clearing E-Rank
  assert.ok(selectGateRank(state, 'D').error);
  assert.ok(selectGateRank(state, 'C').error);
  assert.ok(selectGateRank(state, 'A').error);
  assert.ok(selectGateRank(state, 'S').error);

  // Minimum Survival must NOT unlock D-Rank (anti-cheat)
  state = updateDailyProgress(state, { pushups: 1 });
  state = claimMinimumSurvival(state).state;
  assert.ok(selectGateRank(state, 'D').error);

  // Completing full E-Rank Daily Quest unlocks D-Rank (while C-Rank stays locked)
  state = updateDailyProgress(state, { pushups: 5, squats: 10, walkMinutes: 15, waterMl: 2500 });
  const clearedE = claimQuestCompleteRewards(state);
  assert.equal(clearedE.newlyUnlockedRank, 'D');
  assert.equal(selectGateRank(clearedE.state, 'D').error, undefined);
  assert.ok(selectGateRank(clearedE.state, 'C').error);
});

test('Midnight rollover uses Immunity Potion if owned, otherwise triggers Penalty Quest red mode', () => {
  const withShield = createInitialState('2026-12-11', true);
  assert.equal(withShield.player.inventory.immunityPotions, 1);

  const shieldedRollover = processDayRollover(withShield, '2026-12-12');
  assert.equal(shieldedRollover.outcome, 'shielded');
  assert.equal(shieldedRollover.state.player.inventory.immunityPotions, 0);
  assert.equal(shieldedRollover.state.penalty.active, false);

  const penaltyRollover = processDayRollover(shieldedRollover.state, '2026-12-13');
  assert.equal(penaltyRollover.outcome, 'penalty');
  assert.equal(penaltyRollover.state.penalty.active, true);
  assert.equal(penaltyRollover.state.player.streak, 0);

  const escaped = escapePenaltyZone(penaltyRollover.state);
  assert.equal(escaped.penalty.active, false);
});

test('System Shop supports purchase validation and custom item add/edit/delete', () => {
  let state = createInitialState('2026-12-11', true);
  const tooExpensive = purchaseShopItem(state, 'recovery-ration');
  assert.ok(tooExpensive.error);

  const bought = purchaseShopItem(state, 'anime-ep');
  assert.equal(bought.error, undefined);
  assert.equal(bought.state.player.gold, 50); // 250 - 200
  assert.equal(bought.state.purchases.length, 1);

  const added = upsertShopItem(bought.state, {
    name: 'New Manga Volume',
    description: 'Physical tankobon reward',
    cost: 600,
  });
  assert.equal(added.error, undefined);
  const createdItem = added.state.shopItems.find((i) => i.name === 'New Manga Volume');
  assert.ok(createdItem);

  const edited = upsertShopItem(added.state, {
    id: createdItem.id,
    name: 'Collector Manga Volume',
    description: 'Hardcover',
    cost: 750,
  });
  assert.equal(edited.state.shopItems.find((i) => i.id === createdItem.id)?.cost, 750);

  const afterDelete = deleteShopItem(edited.state, createdItem.id);
  assert.equal(afterDelete.shopItems.find((i) => i.id === createdItem.id), undefined);
});

test('Shadow Army milestones unlock every 2 kg sequentially and Beru at 70 kg unlocks Shadow Monarch purple theme', () => {
  const state = createInitialState('2026-12-11', true);
  assert.ok(extractShadowBoss(state, 'kasaka').error);

  // Logging 70 kg directly still blocks skipping directly to Beru before earlier bosses
  const logged70 = logPlayerWeight(state, 70);
  assert.ok(extractShadowBoss(logged70.state, 'beru').error);

  // Extract strictly in sequence: Kasaka -> Tank -> Igris -> Tusk -> Beru
  let curr = logged70.state;
  for (const bossId of ['kasaka', 'cerberus', 'igris', 'tusk', 'beru']) {
    const res = extractShadowBoss(curr, bossId);
    assert.equal(res.error, undefined);
    curr = res.state;
  }

  assert.equal(curr.player.monarchThemeUnlocked, true);
  assert.equal(curr.player.themeMode, 'monarch');
  assert.equal(derivePlayerJob(80, 70, 1), 'Shadow Monarch');
});

test('notification preferences default to enabled across all System event categories', () => {
  const state = createInitialState('2026-12-11', true);
  assert.equal(state.notificationPrefs.deviceEnabled, true);
  assert.equal(state.notificationPrefs.dailyReminders, true);
  assert.equal(state.notificationPrefs.questProgress, true);
  assert.equal(state.notificationPrefs.levelUps, true);
  assert.equal(state.notificationPrefs.calorieWarnings, true);
  assert.equal(state.notificationPrefs.shadowBosses, true);
  assert.equal(state.notificationPrefs.penaltyAlerts, true);
});
