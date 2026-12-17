import { DAILY_PRACTICE_GOAL, STATS_CACHE_KEY } from '../constants';
import { getDaysDifference, debouncedStorageSet, getISTDateString } from '../utils';
import { idbGet } from './deviceIdentity';
import toast from 'react-hot-toast';

interface StreakUpdateResult {
  streak: number;
  shields: number;
  lastStreakDate: string;
  streakUpdated: boolean;
}

interface ShieldProtectionResult {
  streak: number;
  shields: number;
  lastStreakDateString: string;
  needsDbUpdate: boolean;
}

interface WeeklyRewardResult {
  rewardShields: number;
  bonusXP: number;
  claimed: boolean;
}

export interface CachedStatsData {
  streak?: number;
  shields?: number;
  totalXP?: number;
  weeklyXP?: number;
  xpHistory?: Record<string, number>;
  dailyLessonCompletedToday?: boolean;
  dailyCount?: number;
  playedAllToday?: boolean;
  practiceCount?: number;
}

interface StreakSourceData {
  streak?: number;
  shields?: number;
  lastStreakDate?: string;
}

const notifiedShieldDates = new Set<string>();

const notifyShieldOnce = (
  key: string,
  message: string,
  icon: string,
  duration?: number
): void => {
  if (notifiedShieldDates.has(key)) return;
  notifiedShieldDates.add(key);
  toast(message, duration ? { icon, duration } : { icon });
};

export const loadCachedUserStats = async (uid: string): Promise<CachedStatsData | null> => {
  const cacheKey = STATS_CACHE_KEY(uid);
  let parsedStats: CachedStatsData | null = null;

  try {
    const cachedStats = localStorage.getItem(cacheKey);
    if (cachedStats) {
      parsedStats = JSON.parse(cachedStats) as CachedStatsData;
    }
  } catch (e: unknown) {
    console.error('Error parsing stats cache', e);
  }

  if (!parsedStats) {
    parsedStats = await idbGet<CachedStatsData>(cacheKey);
    if (parsedStats) {
      debouncedStorageSet(cacheKey, parsedStats, 300);
    }
  }

  return parsedStats;
};

export const saveCachedUserStats = (uid: string, stats: CachedStatsData): void => {
  debouncedStorageSet(STATS_CACHE_KEY(uid), stats, 300);
};

export const cleanXpHistory7Days = (
  currentXpHistory: Record<string, number> = {}
): Record<string, number> => {
  const cleaned: Record<string, number> = {};
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = getISTDateString(d.getTime());
    if (currentXpHistory[dateStr]) {
      cleaned[dateStr] = currentXpHistory[dateStr];
    }
  }
  return cleaned;
};

export const checkStreakUpdate = (
  currentData: StreakSourceData,
  newDailyLessonCompleted: boolean,
  newPlayedAll: boolean,
  newPracticeCount: number,
  todayString: string
): StreakUpdateResult => {
  let { streak = 0, shields = 0, lastStreakDate = '' } = currentData;

  const isDailyGoalMet =
    newDailyLessonCompleted && newPlayedAll && newPracticeCount >= DAILY_PRACTICE_GOAL;

  if (!isDailyGoalMet || lastStreakDate === todayString) {
    return { streak, shields, lastStreakDate, streakUpdated: false };
  }

  const diffDays = lastStreakDate ? getDaysDifference(todayString, lastStreakDate) : 999;
  lastStreakDate = todayString;

  if (diffDays > 1) {
    streak = 1;
    if (Math.random() < 0.4) {
      shields += 1;
      toast.success('🎲 Lucky Welcome Drop! +1 Shield Point to protect your streak!', {
        icon: '🛡️',
        duration: 4500,
      });
    }
    return { streak, shields, lastStreakDate, streakUpdated: true };
  }

  streak += 1;

  if (streak === 100) {
    shields += 5;
    toast.success('🌟 100-Day Grand Milestone! +5 Shield Points awarded!', {
      icon: '🛡️',
      duration: 5000,
    });
  } else if (streak === 50) {
    shields += 3;
    toast.success('🏆 50-Day Epic Milestone! +3 Shield Points awarded!', {
      icon: '🛡️',
      duration: 5000,
    });
  } else if (streak % 10 === 0) {
    shields += 1;
    toast.success(`🎯 ${streak}-Day Streak Milestone! +1 Shield Point!`, {
      icon: '🛡️',
      duration: 4000,
    });
  } else if (streak >= 1 && streak <= 10 && Math.random() < 0.35) {
    shields += 1;
    toast.success('🎲 Lucky Shield Drop! You earned +1 bonus Shield Point!', {
      icon: '🛡️',
      duration: 4500,
    });
  }

  return { streak, shields, lastStreakDate, streakUpdated: true };
};

export const processShieldProtection = (
  currentStreak: number,
  currentShields: number,
  lastStreakDateString: string,
  todayString: string
): ShieldProtectionResult => {
  if (!lastStreakDateString || lastStreakDateString === todayString || currentStreak <= 0) {
    return {
      streak: currentStreak,
      shields: currentShields,
      lastStreakDateString,
      needsDbUpdate: false,
    };
  }

  const diffDays = getDaysDifference(todayString, lastStreakDateString);
  if (diffDays <= 1) {
    return {
      streak: currentStreak,
      shields: currentShields,
      lastStreakDateString,
      needsDbUpdate: false,
    };
  }

  const daysMissed = diffDays - 1;

  if (currentShields >= daysMissed) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const newLastStreakDate = getISTDateString(yesterday.getTime());

    notifyShieldOnce(
      `${todayString}_saved_${daysMissed}`,
      `Shield activated! Streak saved. (-${daysMissed} 🛡️)`,
      '🛡️',
      5000
    );

    return {
      streak: currentStreak,
      shields: currentShields - daysMissed,
      lastStreakDateString: newLastStreakDate,
      needsDbUpdate: true,
    };
  }

  notifyShieldOnce(`${todayString}_lost`, 'Streak lost! Not enough shields.', '💔');

  return {
    streak: 0,
    shields: currentShields,
    lastStreakDateString,
    needsDbUpdate: false,
  };
};

export const computeWeeklyReward = (
  weeklyXP: number,
  alreadyClaimed: boolean
): WeeklyRewardResult => {
  if (weeklyXP < 1000 || alreadyClaimed) {
    return { rewardShields: 0, bonusXP: 0, claimed: alreadyClaimed };
  }

  const rewardType = Math.floor(Math.random() * 2);
  let rewardShields = 0;
  let bonusXP = 0;

  if (rewardType === 0) {
    rewardShields = Math.floor(Math.random() * 3) + 1;
    toast.success(
      `🎉 Weekly Goal Reached! You won ${rewardShields} Shield${rewardShields > 1 ? 's' : ''}!`,
      { icon: '🎁', duration: 5000 }
    );
  } else {
    bonusXP = [100, 200, 300][Math.floor(Math.random() * 3)];
    toast.success(`🎉 Weekly Goal Reached! You won a surprise bonus of ${bonusXP} XP!`, {
      icon: '🎁',
      duration: 5000,
    });
  }

  return {
    rewardShields,
    bonusXP,
    claimed: true,
  };
};
