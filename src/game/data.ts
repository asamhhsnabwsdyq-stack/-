import type { AchievementDef, LevelDef, PuzzleId, ThemeDef, WorldDef } from './types';

export const HERO_KEYART_URL = '/src/assets/images/mind_trap_hero_keyart_1798163738556.jpg';
export const IMPOSSIBLE_ART_URL = '/src/assets/images/world_impossible_room_1798163739115.jpg';
export const EMBLEM_ART_URL = '/src/assets/images/mind_trap_emblem_1798163739621.jpg';

export const THEMES: ThemeDef[] = [
  {
    id: 'obsidian',
    requiredStars: 0,
    accentHex: '#3b82f6',
    secondaryHex: '#6366f1',
    metalHex: '#c8a96e',
    bgHex: '#080c17',
  },
  {
    id: 'cobalt',
    requiredStars: 3,
    accentHex: '#0ea5e9',
    secondaryHex: '#2563eb',
    metalHex: '#cbd5e1',
    bgHex: '#07101f',
  },
  {
    id: 'amethyst',
    requiredStars: 6,
    accentHex: '#8b5cf6',
    secondaryHex: '#6366f1',
    metalHex: '#d4b483',
    bgHex: '#0d091b',
  },
  {
    id: 'auric',
    requiredStars: 12,
    accentHex: '#f59e0b',
    secondaryHex: '#6366f1',
    metalHex: '#e2c179',
    bgHex: '#100d0b',
  },
];

export const WORLDS: WorldDef[] = [
  {
    id: 'beginning',
    order: 1,
    accentHex: '#3b82f6',
    levelIds: ['triad-lock'],
    plannedTotal: 6,
  },
  {
    id: 'illusions',
    order: 2,
    accentHex: '#8b5cf6',
    levelIds: ['hidden-angle'],
    plannedTotal: 6,
  },
  {
    id: 'logic',
    order: 3,
    accentHex: '#06b6d4',
    levelIds: ['quantum-balance'],
    plannedTotal: 6,
  },
  {
    id: 'speed',
    order: 4,
    accentHex: '#6366f1',
    levelIds: ['echo-matrix'],
    plannedTotal: 6,
  },
  {
    id: 'master',
    order: 5,
    accentHex: '#f59e0b',
    levelIds: ['impossible-room'],
    plannedTotal: 6,
  },
];

export const LEVELS: LevelDef[] = [
  {
    id: 'triad-lock',
    worldId: 'beginning',
    number: 1,
    category: 'pattern',
    difficulty: 1,
    parTimeSec: 35,
    parMoves: 8,
    xpReward: 120,
    hintCount: 3,
  },
  {
    id: 'hidden-angle',
    worldId: 'illusions',
    number: 2,
    category: 'perception',
    difficulty: 2,
    parTimeSec: 40,
    parMoves: 1,
    xpReward: 160,
    hintCount: 3,
  },
  {
    id: 'quantum-balance',
    worldId: 'logic',
    number: 3,
    category: 'logic',
    difficulty: 3,
    parTimeSec: 60,
    parMoves: 6,
    xpReward: 200,
    hintCount: 3,
  },
  {
    id: 'echo-matrix',
    worldId: 'speed',
    number: 4,
    category: 'memory',
    difficulty: 3,
    parTimeSec: 55,
    parMoves: 12,
    xpReward: 220,
    hintCount: 3,
  },
  {
    id: 'impossible-room',
    worldId: 'master',
    number: 5,
    category: 'impossible',
    difficulty: 5,
    parTimeSec: 90,
    parMoves: 8,
    xpReward: 320,
    isImpossible: true,
    hintCount: 3,
  },
  {
    id: 'daily-cipher',
    worldId: 'beginning',
    number: 6,
    category: 'daily',
    difficulty: 3,
    parTimeSec: 50,
    parMoves: 12,
    xpReward: 250,
    isDaily: true,
    hintCount: 3,
  },
];

export const CAMPAIGN_ORDER: PuzzleId[] = [
  'triad-lock',
  'hidden-angle',
  'quantum-balance',
  'echo-matrix',
  'impossible-room',
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-light', iconKey: 'compass' },
  { id: 'sharp-eye', iconKey: 'eye' },
  { id: 'balanced-mind', iconKey: 'scale' },
  { id: 'echo-master', iconKey: 'zap' },
  { id: 'rule-breaker', iconKey: 'key' },
  { id: 'daily-spark', iconKey: 'calendar' },
  { id: 'star-collector', iconKey: 'star' },
  { id: 'perfectionist', iconKey: 'trophy' },
];

export function getLevelById(id: PuzzleId): LevelDef {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}

export function getThemeById(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Deterministic integer seed from a YYYY-MM-DD string */
export function hashDateSeed(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

export function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
