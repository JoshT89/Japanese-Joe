import { UserProgress, SrsRecord } from '../types';

const STORAGE_KEY = 'japanese_joe_progress_v1';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const DEFAULT_PROGRESS: UserProgress = {
  learnerName: 'Joe',
  xp: 0,
  streakDays: 1,
  lastStudyDate: todayKey(),
  dailyXp: 0,
  dailyGoal: 60,
  romajiMode: 'full',
  darkMode: false,
  soundEffects: true,
  slowAudioDefault: false,
  srs: {},
  completedRoleplays: [],
  quizzesCompleted: 0,
  bestBlitzScore: 0,
};

export interface BeltRank {
  name: string;
  jpName: string;
  minXp: number;
  nextXp: number | null;
  color: string;
  badge: string;
}

export const BELT_RANKS: BeltRank[] = [
  { name: 'White Belt', jpName: 'しろおび · Newcomer', minXp: 0, nextXp: 100, color: '#94A3B8', badge: '🥋' },
  { name: 'Gold Belt', jpName: 'きおび · Kana Sprout', minXp: 100, nextXp: 280, color: '#D49A2A', badge: '🌟' },
  { name: 'Matcha Belt', jpName: 'みどりおび · Rhythm Walker', minXp: 280, nextXp: 550, color: '#2E7D5B', badge: '🍵' },
  { name: 'Indigo Belt', jpName: 'あいおび · Tokyo Explorer', minXp: 550, nextXp: 950, color: '#2B4C7E', badge: '🌊' },
  { name: 'Torii Belt', jpName: 'あかおび · Izakaya Regular', minXp: 950, nextXp: 1500, color: '#D94126', badge: '⛩️' },
  { name: 'Shodan Master', jpName: 'しょだん · Basics Mastered!', minXp: 1500, nextXp: null, color: '#1B1F2A', badge: '🏆' },
];

export function getCurrentBelt(xp: number): { current: BeltRank; progressPct: number; xpToNext: number } {
  let current = BELT_RANKS[0];
  for (const belt of BELT_RANKS) {
    if (xp >= belt.minXp) current = belt;
  }
  if (current.nextXp === null) {
    return { current, progressPct: 100, xpToNext: 0 };
  }
  const span = current.nextXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    current,
    progressPct: Math.min(100, Math.round((gained / span) * 100)),
    xpToNext: Math.max(0, current.nextXp - xp),
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, lastStudyDate: todayKey() };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const merged: UserProgress = {
      ...DEFAULT_PROGRESS,
      ...parsed,
      srs: parsed.srs || {},
      completedRoleplays: parsed.completedRoleplays || [],
    };

    // Update streak / dailyXp if a new day has started
    const today = todayKey();
    if (merged.lastStudyDate !== today) {
      const prev = new Date(merged.lastStudyDate + 'T00:00:00');
      const now = new Date(today + 'T00:00:00');
      const diffDays = Math.round((now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        merged.streakDays = Math.max(1, merged.streakDays + 1);
      } else if (diffDays > 1) {
        merged.streakDays = 1;
      }
      merged.dailyXp = 0;
      merged.lastStudyDate = today;
    }
    return merged;
  } catch {
    return { ...DEFAULT_PROGRESS, lastStudyDate: todayKey() };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota issues
  }
}

// SRS intervals in milliseconds by level (1..5)
const SRS_INTERVALS_MS = [
  0,
  10 * 60 * 1000,         // Level 1: 10 minutes
  4 * 60 * 60 * 1000,     // Level 2: 4 hours
  24 * 60 * 60 * 1000,    // Level 3: 1 day
  3 * 24 * 60 * 60 * 1000, // Level 4: 3 days
  14 * 24 * 60 * 60 * 1000, // Level 5: 14 days (Mastered)
];

export function recordSrsReview(
  prev: UserProgress,
  itemId: string,
  isCorrect: boolean,
  xpGain = 10
): UserProgress {
  const now = Date.now();
  const existing: SrsRecord = prev.srs[itemId] || {
    id: itemId,
    level: 0,
    correctCount: 0,
    wrongCount: 0,
    lastReviewed: 0,
    nextReview: 0,
  };

  const nextLevel = isCorrect
    ? Math.min(5, existing.level + 1)
    : Math.max(1, existing.level - 1);

  const interval = isCorrect ? SRS_INTERVALS_MS[nextLevel] : 2 * 60 * 1000;

  const updatedRecord: SrsRecord = {
    ...existing,
    level: nextLevel,
    correctCount: existing.correctCount + (isCorrect ? 1 : 0),
    wrongCount: existing.wrongCount + (isCorrect ? 0 : 1),
    lastReviewed: now,
    nextReview: now + interval,
  };

  const earned = isCorrect ? xpGain : Math.max(2, Math.floor(xpGain / 3));

  return {
    ...prev,
    xp: prev.xp + earned,
    dailyXp: prev.dailyXp + earned,
    lastStudyDate: todayKey(),
    srs: {
      ...prev.srs,
      [itemId]: updatedRecord,
    },
  };
}

export function addXp(prev: UserProgress, amount: number): UserProgress {
  return {
    ...prev,
    xp: prev.xp + amount,
    dailyXp: prev.dailyXp + amount,
    lastStudyDate: todayKey(),
  };
}

export function getSrsMasteryLabel(level: number): { label: string; color: string } {
  if (level >= 4) return { label: 'Mastered', color: '#2E7D5B' };
  if (level >= 2) return { label: 'Familiar', color: '#2B4C7E' };
  if (level >= 1) return { label: 'Learning', color: '#C88A1E' };
  return { label: 'New', color: '#94A3B8' };
}

export function getDueItemIds(srs: Record<string, SrsRecord>): string[] {
  const now = Date.now();
  return Object.values(srs)
    .filter((r) => r.nextReview <= now || r.level <= 1)
    .sort((a, b) => a.nextReview - b.nextReview)
    .map((r) => r.id);
}

export function getGreetingForTime(name: string): { jp: string; romaji: string; en: string } {
  const hour = new Date().getHours();
  if (hour < 11) {
    return { jp: `おはよう、${name === 'Joe' ? 'ジョー' : name}！`, romaji: 'Ohayou!', en: `Good morning, ${name}!` };
  }
  if (hour < 18) {
    return { jp: `こんにちは、${name === 'Joe' ? 'ジョー' : name}！`, romaji: 'Konnichiwa!', en: `Good afternoon, ${name}!` };
  }
  return { jp: `こんばんは、${name === 'Joe' ? 'ジョー' : name}！`, romaji: 'Konbanwa!', en: `Good evening, ${name}!` };
}
