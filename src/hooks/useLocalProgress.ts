import { useCallback, useEffect, useState } from 'react';

export interface ProgressState {
  starsTotal: number;
  completedSongs: Record<string, { stars: number; completions: number }>;
  completedLessons: Record<string, { stars: number; bestAccuracy: number; completions: number }>;
  exploredTheoryIds: string[];
  unlockedBadgeIds: string[];
  practiceDates: string[]; // YYYY-MM-DD
  showKeyLetters: boolean;
  showBlackKeyLabels: boolean;
  volume: number;
}

const STORAGE_KEY = 'woodland_keys_progress_v1';

const DEFAULT_STATE: ProgressState = {
  starsTotal: 0,
  completedSongs: {},
  completedLessons: {},
  exploredTheoryIds: [],
  unlockedBadgeIds: [],
  practiceDates: [],
  showKeyLetters: true,
  showBlackKeyLabels: true,
  volume: 0.8,
};

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadInitialState(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedSongs: parsed.completedSongs ?? {},
      completedLessons: parsed.completedLessons ?? {},
      exploredTheoryIds: Array.isArray(parsed.exploredTheoryIds) ? parsed.exploredTheoryIds : [],
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
      practiceDates: Array.isArray(parsed.practiceDates) ? parsed.practiceDates : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function evaluateBadges(state: ProgressState): string[] {
  const unlocked = new Set(state.unlockedBadgeIds);
  const songsCount = Object.keys(state.completedSongs).length;
  const lessonsCount = Object.keys(state.completedLessons).length;
  const hasThreeStars =
    Object.values(state.completedSongs).some((s) => s.stars >= 3) ||
    Object.values(state.completedLessons).some((l) => l.stars >= 3);

  if (songsCount >= 1) unlocked.add('barnaby');
  if (lessonsCount >= 1) unlocked.add('clover');
  if (hasThreeStars) unlocked.add('pip');
  if (state.exploredTheoryIds.length >= 3) unlocked.add('hazel');
  if (songsCount >= 3) unlocked.add('pippin');
  if (state.starsTotal >= 15) unlocked.add('maple');

  return Array.from(unlocked);
}

export function useLocalProgress() {
  const [progress, setProgress] = useState<ProgressState>(loadInitialState);
  const [newlyUnlockedBadgeId, setNewlyUnlockedBadgeId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const recordSongCompletion = useCallback((songId: string, starsEarned: number) => {
    setProgress((prev) => {
      const existing = prev.completedSongs[songId];
      const bestStars = Math.max(existing?.stars ?? 0, starsEarned);
      const addedStars = existing ? Math.max(0, starsEarned - existing.stars) : starsEarned;
      const today = todayIso();
      const practiceDates = prev.practiceDates.includes(today)
        ? prev.practiceDates
        : [...prev.practiceDates, today];

      const next: ProgressState = {
        ...prev,
        starsTotal: prev.starsTotal + addedStars,
        completedSongs: {
          ...prev.completedSongs,
          [songId]: {
            stars: bestStars,
            completions: (existing?.completions ?? 0) + 1,
          },
        },
        practiceDates,
      };
      const nextBadges = evaluateBadges(next);
      const freshBadge = nextBadges.find((id) => !prev.unlockedBadgeIds.includes(id));
      if (freshBadge) setNewlyUnlockedBadgeId(freshBadge);
      return { ...next, unlockedBadgeIds: nextBadges };
    });
  }, []);

  const recordLessonCompletion = useCallback(
    (lessonId: string, starsEarned: number, accuracy: number) => {
      setProgress((prev) => {
        const existing = prev.completedLessons[lessonId];
        const bestStars = Math.max(existing?.stars ?? 0, starsEarned);
        const addedStars = existing ? Math.max(0, starsEarned - existing.stars) : starsEarned;
        const today = todayIso();
        const practiceDates = prev.practiceDates.includes(today)
          ? prev.practiceDates
          : [...prev.practiceDates, today];

        const next: ProgressState = {
          ...prev,
          starsTotal: prev.starsTotal + addedStars,
          completedLessons: {
            ...prev.completedLessons,
            [lessonId]: {
              stars: bestStars,
              bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
              completions: (existing?.completions ?? 0) + 1,
            },
          },
          practiceDates,
        };
        const nextBadges = evaluateBadges(next);
        const freshBadge = nextBadges.find((id) => !prev.unlockedBadgeIds.includes(id));
        if (freshBadge) setNewlyUnlockedBadgeId(freshBadge);
        return { ...next, unlockedBadgeIds: nextBadges };
      });
    },
    []
  );

  const recordTheoryExplored = useCallback((theoryId: string) => {
    setProgress((prev) => {
      if (prev.exploredTheoryIds.includes(theoryId)) return prev;
      const today = todayIso();
      const practiceDates = prev.practiceDates.includes(today)
        ? prev.practiceDates
        : [...prev.practiceDates, today];

      const next: ProgressState = {
        ...prev,
        starsTotal: prev.starsTotal + 1,
        exploredTheoryIds: [...prev.exploredTheoryIds, theoryId],
        practiceDates,
      };
      const nextBadges = evaluateBadges(next);
      const freshBadge = nextBadges.find((id) => !prev.unlockedBadgeIds.includes(id));
      if (freshBadge) setNewlyUnlockedBadgeId(freshBadge);
      return { ...next, unlockedBadgeIds: nextBadges };
    });
  }, []);

  const updatePreferences = useCallback(
    (patch: Partial<Pick<ProgressState, 'showKeyLetters' | 'showBlackKeyLabels' | 'volume'>>) => {
      setProgress((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress((prev) => ({
      ...DEFAULT_STATE,
      volume: prev.volume,
      showKeyLetters: prev.showKeyLetters,
      showBlackKeyLabels: prev.showBlackKeyLabels,
    }));
  }, []);

  const dismissNewBadge = useCallback(() => setNewlyUnlockedBadgeId(null), []);

  return {
    progress,
    newlyUnlockedBadgeId,
    dismissNewBadge,
    recordSongCompletion,
    recordLessonCompletion,
    recordTheoryExplored,
    updatePreferences,
    resetProgress,
  };
}
