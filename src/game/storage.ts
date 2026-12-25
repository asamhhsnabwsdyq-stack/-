import {
  CAMPAIGN_ORDER,
  THEMES,
  getLevelById,
  getTodayDateKey,
} from './data';
import type {
  ChallengeParam,
  LevelProgress,
  PlayerProgress,
  PuzzleId,
  PuzzleResultPayload,
  ThemeId,
} from './types';

const STORAGE_KEY = 'mind_trap_progress_v1';

function createEmptyLevels(): Record<PuzzleId, LevelProgress> {
  return {
    'triad-lock': { completed: false, stars: 0, bestTimeSec: null, bestMoves: null, attempts: 0 },
    'hidden-angle': { completed: false, stars: 0, bestTimeSec: null, bestMoves: null, attempts: 0 },
    'quantum-balance': { completed: false, stars: 0, bestTimeSec: null, bestMoves: null, attempts: 0 },
    'echo-matrix': { completed: false, stars: 0, bestTimeSec: null, bestMoves: null, attempts: 0 },
    'impossible-room': { completed: false, stars: 0, bestTimeSec: null, bestMoves: null, attempts: 0 },
    'daily-cipher': { completed: false, stars: 0, bestTimeSec: null, bestMoves: null, attempts: 0 },
  };
}

export function createDefaultProgress(): PlayerProgress {
  return {
    playerName: 'Seeker',
    xp: 0,
    selectedTheme: 'obsidian',
    unlockedThemes: ['obsidian'],
    levels: createEmptyLevels(),
    achievements: [],
    dailyCompletedDates: [],
    dailyStreak: 0,
    runHistory: [],
    hintsUsedTotal: 0,
    settings: {
      language: 'en',
      graphics: 'high',
      musicEnabled: true,
      sfxEnabled: true,
      reducedMotion: false,
    },
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      levels: { ...defaults.levels, ...(parsed.levels ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      unlockedThemes: Array.isArray(parsed.unlockedThemes)
        ? Array.from(new Set(['obsidian', ...parsed.unlockedThemes])) as ThemeId[]
        : ['obsidian'],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
      runHistory: Array.isArray(parsed.runHistory) ? parsed.runHistory.slice(0, 50) : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function resetStoredProgress(): PlayerProgress {
  const prev = loadProgress();
  const fresh = createDefaultProgress();
  fresh.settings = { ...prev.settings };
  saveProgress(fresh);
  return fresh;
}

export function getTotalStars(progress: PlayerProgress): number {
  return (Object.values(progress.levels) as LevelProgress[]).reduce(
    (sum, lv) => sum + (lv.stars || 0),
    0
  );
}

export function getCompletedCampaignCount(progress: PlayerProgress): number {
  return CAMPAIGN_ORDER.filter((id) => progress.levels[id]?.completed).length;
}

export function getPlayerLevel(xp: number): {
  level: number;
  currentXp: number;
  nextXp: number;
  ratio: number;
} {
  let level = 1;
  let remaining = xp;
  let needed = 200;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 200 + (level - 1) * 90;
  }
  return {
    level,
    currentXp: remaining,
    nextXp: needed,
    ratio: Math.min(1, remaining / needed),
  };
}

export function computeStars(
  levelId: PuzzleId,
  timeSec: number,
  moves: number,
  bonusPenalty = 0
): number {
  const def = getLevelById(levelId);
  let stars = 1;
  const timeGood = timeSec <= def.parTimeSec * 1.65;
  const timeGreat = timeSec <= def.parTimeSec;
  const movesOk = def.parMoves <= 1 || moves <= def.parMoves * 1.75;
  const movesGreat = def.parMoves <= 1 || moves <= def.parMoves;

  if (bonusPenalty === 0 && timeGood && movesOk) stars = 2;
  if (bonusPenalty === 0 && timeGreat && movesGreat) stars = 3;
  return stars;
}

export function computeScore(levelId: PuzzleId, timeSec: number, moves: number, stars: number): number {
  const def = getLevelById(levelId);
  const timeBonus = Math.max(0, Math.round((def.parTimeSec * 2 - timeSec) * 12));
  const moveBonus = Math.max(0, Math.round((def.parMoves * 2 - moves) * 20));
  return Math.max(100, def.difficulty * 350 + stars * 250 + timeBonus + moveBonus);
}

export function applyRunResult(
  progress: PlayerProgress,
  levelId: PuzzleId,
  timeSec: number,
  moves: number,
  bonusPenalty: number,
  activeChallenge: ChallengeParam | null
): { next: PlayerProgress; result: PuzzleResultPayload } {
  const def = getLevelById(levelId);
  const stars = computeStars(levelId, timeSec, moves, bonusPenalty);
  const score = computeScore(levelId, timeSec, moves, stars);

  const prevLv = progress.levels[levelId] ?? {
    completed: false,
    stars: 0,
    bestTimeSec: null,
    bestMoves: null,
    attempts: 0,
  };

  const isFirstClear = !prevLv.completed;
  const isNewBest = prevLv.bestTimeSec === null || timeSec < prevLv.bestTimeSec;
  const xpGained = isFirstClear
    ? def.xpReward + stars * 25
    : Math.max(35, Math.round(def.xpReward * 0.25) + (stars > prevLv.stars ? 35 : 0));

  const nextLevels: Record<PuzzleId, LevelProgress> = {
    ...progress.levels,
    [levelId]: {
      completed: true,
      stars: Math.max(prevLv.stars, stars),
      bestTimeSec: prevLv.bestTimeSec === null ? timeSec : Math.min(prevLv.bestTimeSec, timeSec),
      bestMoves: prevLv.bestMoves === null ? moves : Math.min(prevLv.bestMoves, moves),
      attempts: prevLv.attempts + 1,
      firstCompletedAt: prevLv.firstCompletedAt ?? new Date().toISOString(),
    },
  };

  const today = getTodayDateKey();
  const nextDailyDates = [...progress.dailyCompletedDates];
  let nextStreak = progress.dailyStreak;
  if (def.isDaily && !nextDailyDates.includes(today)) {
    nextDailyDates.push(today);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(
      yesterday.getDate()
    ).padStart(2, '0')}`;
    nextStreak = progress.dailyCompletedDates.includes(yKey) ? progress.dailyStreak + 1 : 1;
  }

  const nextHistory = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      levelId,
      timeSec: Number(timeSec.toFixed(1)),
      moves,
      stars,
      score,
      playedAt: new Date().toISOString(),
      dateKey: def.isDaily ? today : undefined,
    },
    ...progress.runHistory,
  ].slice(0, 50);

  const tentativeProgress: PlayerProgress = {
    ...progress,
    xp: progress.xp + xpGained,
    levels: nextLevels,
    dailyCompletedDates: nextDailyDates,
    dailyStreak: nextStreak,
    runHistory: nextHistory,
  };

  const totalStars = getTotalStars(tentativeProgress);

  const nextUnlockedThemes = [...progress.unlockedThemes];
  let newThemeUnlocked: ThemeId | null = null;
  for (const theme of THEMES) {
    if (totalStars >= theme.requiredStars && !nextUnlockedThemes.includes(theme.id)) {
      nextUnlockedThemes.push(theme.id);
      newThemeUnlocked = theme.id;
    }
  }

  const newAchievements: string[] = [];
  const grant = (id: string) => {
    if (!progress.achievements.includes(id) && !newAchievements.includes(id)) {
      newAchievements.push(id);
    }
  };

  grant('first-light');
  if (levelId === 'hidden-angle') grant('sharp-eye');
  if (levelId === 'quantum-balance') grant('balanced-mind');
  if (levelId === 'echo-matrix') grant('echo-master');
  if (levelId === 'impossible-room') grant('rule-breaker');
  if (levelId === 'daily-cipher') grant('daily-spark');
  if (totalStars >= 10) grant('star-collector');
  if (stars === 3) grant('perfectionist');

  const finalProgress: PlayerProgress = {
    ...tentativeProgress,
    unlockedThemes: nextUnlockedThemes,
    achievements: [...progress.achievements, ...newAchievements],
  };

  saveProgress(finalProgress);

  const beatChallenge =
    activeChallenge && activeChallenge.levelId === levelId
      ? timeSec <= activeChallenge.targetTimeSec
      : null;

  return {
    next: finalProgress,
    result: {
      levelId,
      won: true,
      timeSec: Number(timeSec.toFixed(1)),
      moves,
      stars,
      score,
      xpGained,
      newAchievements,
      newThemeUnlocked,
      isNewBest,
      beatChallenge,
    },
  };
}

export function buildChallengeUrl(levelId: PuzzleId, timeSec: number, stars: number, playerName: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('challenge', levelId);
  url.searchParams.set('time', String(Math.round(timeSec * 10) / 10));
  url.searchParams.set('stars', String(stars));
  url.searchParams.set('from', (playerName || 'Seeker').slice(0, 18));
  return url.toString();
}

export function parseChallengeFromUrl(): ChallengeParam | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('challenge') as PuzzleId | null;
    if (!id) return null;
    const validIds: PuzzleId[] = [
      'triad-lock',
      'hidden-angle',
      'quantum-balance',
      'echo-matrix',
      'impossible-room',
      'daily-cipher',
    ];
    if (!validIds.includes(id)) return null;
    const timeRaw = Number(params.get('time') || 45);
    const starsRaw = Number(params.get('stars') || 2);
    const from = (params.get('from') || 'Friend').slice(0, 18);
    return {
      levelId: id,
      targetTimeSec: Number.isFinite(timeRaw) && timeRaw > 1 ? timeRaw : 45,
      targetStars: Math.min(3, Math.max(1, Math.round(starsRaw) || 2)),
      challengerName: from,
    };
  } catch {
    return null;
  }
}

export function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  const tenths = Math.floor((s - Math.floor(s)) * 10);
  if (mins > 0) {
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }
  return `${rem}.${tenths}s`;
}
