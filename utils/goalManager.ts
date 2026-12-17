import { User } from 'firebase/auth';
import { doc, DocumentReference, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../firebase';
import { getISTDateString, getISTWeekStartString } from '../utils';
import {
  CachedStatsData,
  checkStreakUpdate,
  computeWeeklyReward,
  saveCachedUserStats,
} from './streakManager';

export interface UserStatsDocument extends CachedStatsData {
  lastStreakDate?: string;
  lastDailyLessonDate?: string;
  lastPlayAllDate?: string;
  lastDailyCountDate?: string;
  todayAddedWords?: string[];
  todayPracticedUnmastered?: string[];
  lastPracticeDate?: string;
  weekStart?: string;
  weeklyRewardClaimed?: boolean;
  userId?: string;
}

interface StreakShieldResult {
  newStreak: number;
  newShields: number;
}

interface DailyWordResult extends StreakShieldResult {
  dCount: number;
}

interface PracticeGoalResult extends StreakShieldResult {
  newPracticeCount: number;
}

interface XpUpdateResult {
  newTotalXP: number;
  newWeeklyXP: number;
  newXpHistory: Record<string, number>;
  newShields?: number;
}

interface XpStatsUpdate {
  totalXP: number;
  weeklyXP: number;
  weekStart: string;
  weeklyRewardClaimed: boolean;
  xpHistory: Record<string, number>;
  userId: string;
  shields?: number;
}

const fetchUserStatsDoc = async (
  uid: string
): Promise<{ statsRef: DocumentReference; currentData: UserStatsDocument }> => {
  const statsRef = doc(db, 'vocabulary', `userStats_${uid}`);
  const snap = await getDoc(statsRef);
  const currentData = snap.exists() ? (snap.data() as UserStatsDocument) : {};
  return { statsRef, currentData };
};

const notifyStreakUpdate = (streakUpdated: boolean, newStreak: number): void => {
  if (streakUpdated) {
    toast.success(`Streak: ${newStreak} 🔥`);
  }
};

interface DailyGoalPatch {
  dailyCount?: number;
  dailyLessonCompleted?: boolean;
  playedAll?: boolean;
  practiceCount?: number;
  extraDbFields: Record<string, unknown>;
}

const commitGoalProgressUpdate = async (
  uid: string,
  buildPatch: (currentData: UserStatsDocument, todayString: string) => DailyGoalPatch | null
): Promise<StreakShieldResult | null> => {
  const todayString = getISTDateString();
  const { statsRef, currentData } = await fetchUserStatsDoc(uid);
  const patch = buildPatch(currentData, todayString);
  if (!patch) return null;

  const baseDailyCount =
    currentData.lastDailyCountDate === todayString ? currentData.dailyCount || 0 : 0;
  const baseDailyLesson = currentData.lastDailyLessonDate === todayString;
  const basePlayedAll = currentData.lastPlayAllDate === todayString;
  const basePracticeCount =
    currentData.lastPracticeDate === todayString
      ? currentData.todayPracticedUnmastered?.length || 0
      : 0;

  const dailyCount = patch.dailyCount ?? baseDailyCount;
  const dailyLessonCompleted = patch.dailyLessonCompleted ?? baseDailyLesson;
  const playedAll = patch.playedAll ?? basePlayedAll;
  const practiceCount = patch.practiceCount ?? basePracticeCount;

  const { streak: newStreak, shields: newShields, lastStreakDate, streakUpdated } =
    checkStreakUpdate(
      currentData,
      dailyLessonCompleted,
      playedAll,
      practiceCount,
      todayString
    );

  const updates = {
    streak: newStreak,
    shields: newShields,
    lastStreakDate,
    ...patch.extraDbFields,
  };

  await setDoc(statsRef, { ...updates, userId: uid }, { merge: true });

  saveCachedUserStats(uid, {
    ...currentData,
    streak: newStreak,
    shields: newShields,
    dailyCount,
    dailyLessonCompletedToday: dailyLessonCompleted,
    playedAllToday: playedAll,
    practiceCount,
  });

  notifyStreakUpdate(streakUpdated, newStreak);
  return { newStreak, newShields };
};

export const handleCompleteDailyLessonInDb = async (
  user: User
): Promise<StreakShieldResult> => {
  const result = await commitGoalProgressUpdate(user.uid, (_data, todayString) => ({
    dailyLessonCompleted: true,
    extraDbFields: { lastDailyLessonDate: todayString },
  }));
  return result!;
};

export const handleIncrementDailyWordCountInDb = async (
  user: User,
  wordText: string
): Promise<DailyWordResult | null> => {
  const normalizedWord = wordText.toLowerCase().trim();
  let nextDailyCount = 0;

  const result = await commitGoalProgressUpdate(user.uid, (currentData, todayString) => {
    const isSameDay = currentData.lastDailyCountDate === todayString;
    const baseWords = isSameDay ? currentData.todayAddedWords || [] : [];
    if (baseWords.includes(normalizedWord)) return null;

    nextDailyCount = (isSameDay ? currentData.dailyCount || 0 : 0) + 1;
    return {
      dailyCount: nextDailyCount,
      extraDbFields: {
        dailyCount: nextDailyCount,
        lastDailyCountDate: todayString,
        todayAddedWords: [...baseWords, normalizedWord],
      },
    };
  });

  return result ? { ...result, dCount: nextDailyCount } : null;
};

export const handleRecordPlayAllInDb = async (
  user: User
): Promise<StreakShieldResult> => {
  const result = await commitGoalProgressUpdate(user.uid, (_data, todayString) => ({
    playedAll: true,
    extraDbFields: { lastPlayAllDate: todayString },
  }));
  return result!;
};

export const handleRecordPracticeInDb = async (
  user: User,
  wordId: string
): Promise<PracticeGoalResult | null> => {
  let nextPracticeCount = 0;

  const result = await commitGoalProgressUpdate(user.uid, (currentData, todayString) => {
    const basePracticed =
      currentData.lastPracticeDate === todayString
        ? currentData.todayPracticedUnmastered || []
        : [];
    if (basePracticed.includes(wordId)) return null;

    const todayPracticedUnmastered = [...basePracticed, wordId];
    nextPracticeCount = todayPracticedUnmastered.length;
    return {
      practiceCount: nextPracticeCount,
      extraDbFields: {
        todayPracticedUnmastered,
        lastPracticeDate: todayString,
      },
    };
  });

  return result ? { ...result, newPracticeCount: nextPracticeCount } : null;
};

export const handleAddXpInDb = async (
  user: User,
  amount: number,
  reason: string
): Promise<XpUpdateResult> => {
  const { statsRef, currentData } = await fetchUserStatsDoc(user.uid);

  let newTotalXP = (currentData.totalXP || 0) + amount;
  const thisWeekStart = getISTWeekStartString();
  const isNewWeek = currentData.weekStart !== thisWeekStart;
  const newWeeklyXP = isNewWeek ? amount : (currentData.weeklyXP || 0) + amount;
  const initialClaimed = isNewWeek ? false : Boolean(currentData.weeklyRewardClaimed);

  const reward = computeWeeklyReward(newWeeklyXP, initialClaimed);
  newTotalXP += reward.bonusXP;
  const newWeeklyRewardClaimed = reward.claimed;

  const newShields = (currentData.shields || 0) + reward.rewardShields;
  const todayStr = getISTDateString();
  const currentXpHistory = currentData.xpHistory || {};
  const newXpHistory: Record<string, number> = {
    ...currentXpHistory,
    [todayStr]: (currentXpHistory[todayStr] || 0) + amount,
  };

  const updates: XpStatsUpdate = {
    totalXP: newTotalXP,
    weeklyXP: newWeeklyXP,
    weekStart: thisWeekStart,
    weeklyRewardClaimed: newWeeklyRewardClaimed,
    xpHistory: newXpHistory,
    userId: user.uid,
    ...(reward.rewardShields > 0 ? { shields: newShields } : {}),
  };

  await setDoc(statsRef, updates, { merge: true });

  saveCachedUserStats(user.uid, {
    ...currentData,
    totalXP: newTotalXP,
    weeklyXP: newWeeklyXP,
    xpHistory: newXpHistory,
    ...(reward.rewardShields > 0 ? { shields: newShields } : {}),
  });

  toast.success(`+${amount} XP: ${reason}`, { icon: '✨' });
  return {
    newTotalXP,
    newWeeklyXP,
    newXpHistory,
    newShields: reward.rewardShields > 0 ? newShields : undefined,
  };
};
