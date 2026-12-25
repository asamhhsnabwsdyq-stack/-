export type Language = 'en' | 'ar';
export type GraphicsQuality = 'low' | 'medium' | 'high';

export type Screen =
  | 'splash'
  | 'menu'
  | 'worlds'
  | 'levels'
  | 'play'
  | 'pause'
  | 'victory'
  | 'failure'
  | 'daily'
  | 'leaderboard'
  | 'profile'
  | 'settings';

export type PuzzleId =
  | 'triad-lock'
  | 'hidden-angle'
  | 'quantum-balance'
  | 'echo-matrix'
  | 'impossible-room'
  | 'daily-cipher';

export type WorldId = 'beginning' | 'illusions' | 'logic' | 'speed' | 'master';

export type PuzzleCategory =
  | 'pattern'
  | 'perception'
  | 'logic'
  | 'memory'
  | 'impossible'
  | 'daily';

export type ThemeId = 'obsidian' | 'cobalt' | 'amethyst' | 'auric';

export interface ThemeDef {
  id: ThemeId;
  requiredStars: number;
  accentHex: string;
  secondaryHex: string;
  metalHex: string;
  bgHex: string;
}

export interface WorldDef {
  id: WorldId;
  order: number;
  accentHex: string;
  levelIds: PuzzleId[];
  plannedTotal: number;
}

export interface LevelDef {
  id: PuzzleId;
  worldId: WorldId;
  number: number;
  category: PuzzleCategory;
  difficulty: 1 | 2 | 3 | 4 | 5;
  parTimeSec: number;
  parMoves: number;
  xpReward: number;
  isDaily?: boolean;
  isImpossible?: boolean;
  hintCount: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0..3
  bestTimeSec: number | null;
  bestMoves: number | null;
  attempts: number;
  firstCompletedAt?: string;
}

export interface RunRecord {
  id: string;
  levelId: PuzzleId;
  timeSec: number;
  moves: number;
  stars: number;
  score: number;
  playedAt: string;
  dateKey?: string;
}

export interface AchievementDef {
  id: string;
  iconKey: 'compass' | 'eye' | 'scale' | 'zap' | 'key' | 'calendar' | 'star' | 'trophy';
}

export interface PlayerSettings {
  language: Language;
  graphics: GraphicsQuality;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  reducedMotion: boolean;
}

export interface PlayerProgress {
  playerName: string;
  xp: number;
  selectedTheme: ThemeId;
  unlockedThemes: ThemeId[];
  levels: Record<PuzzleId, LevelProgress>;
  achievements: string[];
  dailyCompletedDates: string[];
  dailyStreak: number;
  runHistory: RunRecord[];
  hintsUsedTotal: number;
  settings: PlayerSettings;
}

export interface ChallengeParam {
  levelId: PuzzleId;
  targetTimeSec: number;
  targetStars: number;
  challengerName: string;
}

export interface PuzzleHudState {
  progressLabel: string; // e.g. "1 / 3"
  progressRatio: number; // 0..1
  statusKey: string; // i18n key or plain short cue
  secondaryValue?: string; // e.g. balance reading / alignment % / round
  timerSec?: number; // countdown if time-based
  livesLeft?: number;
  maxLives?: number;
  uvActive?: boolean;
  hintRevealed?: number;
  isLocked?: boolean;
}

export interface PuzzleResultPayload {
  levelId: PuzzleId;
  won: boolean;
  timeSec: number;
  moves: number;
  stars: number;
  score: number;
  xpGained: number;
  newAchievements: string[];
  newThemeUnlocked: ThemeId | null;
  isNewBest: boolean;
  beatChallenge: boolean | null;
}

export interface SceneCallbacks {
  onHudUpdate: (hud: PuzzleHudState) => void;
  onMove: (moves: number) => void;
  onSolved: (timeSec: number, moves: number, bonusPenalty?: number) => void;
  onFailed: (reasonKey: string) => void;
  onHintText: (messageKey: string) => void;
  onSfx?: (sfx: string, arg?: number) => void;
}
