import { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { DAILY_ADD_GOAL, DAILY_PRACTICE_GOAL } from '../constants';
import { getISTDateString, getISTWeekStartString } from '../utils';
import {
  loadCachedUserStats,
  saveCachedUserStats,
  cleanXpHistory7Days,
  processShieldProtection,
} from '../utils/streakManager';
import {
  handleCompleteDailyLessonInDb,
  handleIncrementDailyWordCountInDb,
  handleRecordPlayAllInDb,
  handleRecordPracticeInDb,
  handleAddXpInDb,
  statsReference,
  readGuestStats,
  saveGuestStats,
  UserStatsDocument,
} from '../utils/goalManager';

interface UseVocabularyStatsReturn {
  streak: number;
  shields: number;
  totalXP: number;
  weeklyXP: number;
  xpHistory: Record<string, number>;
  dailyCount: number;
  dailyAddGoal: number;
  playedAllToday: boolean;
  practiceCount: number;
  dailyPracticeGoal: number;
  dailyLessonCompletedToday: boolean;
  completeDailyLesson: () => Promise<void>;
  incrementDailyWordCount: (wordText: string) => Promise<void>;
  recordPlayAll: () => Promise<void>;
  recordPractice: (wordId: string, isMastered: boolean) => Promise<void>;
  addXP: (amount: number, reason: string) => Promise<void>;
}

export const useVocabularyStats = (user: User | null): UseVocabularyStatsReturn => {
  const [streak, setStreak] = useState(0);
  const [shields, setShields] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [weeklyXP, setWeeklyXP] = useState(0);
  const [xpHistory, setXpHistory] = useState<Record<string, number>>({});

  const [dailyLessonCompletedToday, setDailyLessonCompletedToday] = useState(false);
  const [dailyCount, setDailyCount] = useState(0);
  const [playedAllToday, setPlayedAllToday] = useState(false);
  const [practiceCount, setPracticeCount] = useState(0);

  const applyStreakAndShields = useCallback((newStreak: number, newShields: number): void => {
    setStreak(newStreak);
    setShields(newShields);
  }, []);

  const resetAllStats = useCallback((): void => {
    applyStreakAndShields(0, 0);
    setTotalXP(0);
    setWeeklyXP(0);
    setXpHistory({});
    setDailyLessonCompletedToday(false);
    setDailyCount(0);
    setPlayedAllToday(false);
    setPracticeCount(0);
  }, [applyStreakAndShields]);

  useEffect(() => {
    if (!user) {
      resetAllStats();
      return;
    }

    let isCancelled = false;
    let hasFetchedServerStats = false;
    const statsRef = statsReference(user.uid);

    const initStats = async (): Promise<void> => {
      const cached = await loadCachedUserStats(user.uid);
      if (isCancelled || hasFetchedServerStats || !cached) return;

      setStreak(cached.streak || 0);
      setShields(cached.shields || 0);
      setTotalXP(cached.totalXP || 0);
      setDailyLessonCompletedToday(cached.dailyLessonCompletedToday || false);
      setDailyCount(cached.dailyCount || 0);
      setPlayedAllToday(cached.playedAllToday || false);
      setPracticeCount(cached.practiceCount || 0);
    };

    const fetchStats = async (): Promise<void> => {
      try {
        let data: UserStatsDocument;
        if (statsRef) {
          const snap = await getDoc(statsRef);
          if (isCancelled || !snap.exists()) return;
          hasFetchedServerStats = true;
          data = snap.data() as UserStatsDocument;
        } else {
          data = readGuestStats(user.uid);
        }
        const todayString = getISTDateString();

        const serverDailyCount = data.lastDailyCountDate === todayString ? data.dailyCount || 0 : 0;
        const serverDailyLessonCompleted = data.lastDailyLessonDate === todayString;
        const serverPlayedAll = data.lastPlayAllDate === todayString;
        const serverPracticeCount =
          data.lastPracticeDate === todayString ? data.todayPracticedUnmastered?.length || 0 : 0;

        const currentXP = data.totalXP || 0;
        let currentWeeklyXP = data.weeklyXP || 0;
        const currentWeekStart = data.weekStart || '';
        const lastStreakDateString = data.lastStreakDate || '';

        const thisWeekStart = getISTWeekStartString();
        if (currentWeekStart !== thisWeekStart) {
          currentWeeklyXP = 0;
          if (statsRef) await setDoc(
            statsRef,
            { weeklyXP: 0, weekStart: thisWeekStart, weeklyRewardClaimed: false },
            { merge: true }
          );
        }

        const currentXpHistory = cleanXpHistory7Days(data.xpHistory || {});
        const protection = processShieldProtection(
          data.streak || 0,
          data.shields || 0,
          lastStreakDateString,
          todayString
        );

        if (statsRef && protection.needsDbUpdate) {
          await updateDoc(statsRef, {
            shields: protection.shields,
            lastStreakDate: protection.lastStreakDateString,
            userId: user.uid,
          });
        }

        if (isCancelled) return;

        const finalStreak = protection.streak;
        const finalShields = protection.shields;

        setDailyLessonCompletedToday(serverDailyLessonCompleted);
        setDailyCount(serverDailyCount);
        setPlayedAllToday(serverPlayedAll);
        setPracticeCount(serverPracticeCount);
        applyStreakAndShields(finalStreak, finalShields);
        setTotalXP(currentXP);
        setWeeklyXP(currentWeeklyXP);
        setXpHistory(currentXpHistory);

        const stats = {
          streak: finalStreak,
          shields: finalShields,
          totalXP: currentXP,
          weeklyXP: currentWeeklyXP,
          xpHistory: currentXpHistory,
          dailyLessonCompletedToday: serverDailyLessonCompleted,
          dailyCount: serverDailyCount,
          playedAllToday: serverPlayedAll,
          practiceCount: serverPracticeCount,
        };
        if (statsRef) saveCachedUserStats(user.uid, stats);
        else saveGuestStats(user.uid, {
          ...data,
          ...stats,
          lastStreakDate: protection.lastStreakDateString,
          weekStart: thisWeekStart,
          weeklyRewardClaimed: currentWeekStart === thisWeekStart && data.weeklyRewardClaimed,
        });
      } catch (e: unknown) {
        console.error('Error fetching stats:', e);
      }
    };

    if (statsRef) void initStats();
    void fetchStats();

    return () => {
      isCancelled = true;
    };
  }, [user, resetAllStats, applyStreakAndShields]);

  const completeDailyLesson = useCallback(async (): Promise<void> => {
    if (!user) return;
    setDailyLessonCompletedToday(true);
    try {
      const res = await handleCompleteDailyLessonInDb(user);
      applyStreakAndShields(res.newStreak, res.newShields);
    } catch (e: unknown) {
      console.error(e);
    }
  }, [user, applyStreakAndShields]);

  const incrementDailyWordCount = useCallback(
    async (wordText: string): Promise<void> => {
      if (!user) return;
      try {
        const res = await handleIncrementDailyWordCountInDb(user, wordText);
        if (res) {
          setDailyCount(res.dCount);
          applyStreakAndShields(res.newStreak, res.newShields);
        }
      } catch (e: unknown) {
        console.error('Failed to update daily stats', e);
      }
    },
    [user, applyStreakAndShields]
  );

  const recordPlayAll = useCallback(async (): Promise<void> => {
    if (!user) return;
    setPlayedAllToday(true);
    try {
      const res = await handleRecordPlayAllInDb(user);
      applyStreakAndShields(res.newStreak, res.newShields);
    } catch (e: unknown) {
      console.error('Failed to record Play All', e);
    }
  }, [user, applyStreakAndShields]);

  const recordPractice = useCallback(
    async (wordId: string, isMastered: boolean): Promise<void> => {
      if (!user || isMastered) return;
      try {
        const res = await handleRecordPracticeInDb(user, wordId);
        if (res) {
          setPracticeCount(res.newPracticeCount);
          applyStreakAndShields(res.newStreak, res.newShields);
        }
      } catch (e: unknown) {
        console.error('Failed to record practice', e);
      }
    },
    [user, applyStreakAndShields]
  );

  const addXP = useCallback(
    async (amount: number, reason: string): Promise<void> => {
      if (!user) return;
      try {
        const res = await handleAddXpInDb(user, amount, reason);
        setTotalXP(res.newTotalXP);
        setWeeklyXP(res.newWeeklyXP);
        setXpHistory(res.newXpHistory);
        if (res.newShields !== undefined) {
          setShields(res.newShields);
        }
      } catch (e: unknown) {
        console.error('Failed to add XP', e);
      }
    },
    [user]
  );

  return {
    streak,
    shields,
    totalXP,
    weeklyXP,
    xpHistory,
    dailyCount,
    dailyAddGoal: DAILY_ADD_GOAL,
    playedAllToday,
    practiceCount,
    dailyPracticeGoal: DAILY_PRACTICE_GOAL,
    dailyLessonCompletedToday,
    completeDailyLesson,
    incrementDailyWordCount,
    recordPlayAll,
    recordPractice,
    addXP,
  };
};
