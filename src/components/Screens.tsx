import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  Eye,
  Flame,
  Globe,
  Key,
  Lock,
  Play,
  RotateCcw,
  Scale,
  Settings,
  Share2,
  Shield,
  Star,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  CAMPAIGN_ORDER,
  EMBLEM_ART_URL,
  HERO_KEYART_URL,
  IMPOSSIBLE_ART_URL,
  LEVELS,
  THEMES,
  WORLDS,
  getLevelById,
  getTodayDateKey,
} from '../game/data';
import type { Translations } from '../game/i18n';
import {
  formatTime,
  getCompletedCampaignCount,
  getPlayerLevel,
  getTotalStars,
} from '../game/storage';
import type {
  ChallengeParam,
  GraphicsQuality,
  Language,
  PlayerProgress,
  PuzzleId,
  PuzzleResultPayload,
  Screen,
  ThemeId,
  WorldId,
} from '../game/types';

function AchievementIcon({ iconKey, className = 'w-5 h-5' }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'compass':
      return <Compass className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'key':
      return <Key className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Trophy className={className} />;
  }
}

function StarRow({ count, total = 3, size = 'w-4 h-4' }: { count: number; total?: number; size?: string }) {
  return (
    <div className="inline-flex items-center gap-1" aria-label={`${count} of ${total} stars`}>
      {Array.from({ length: total }).map((_, i) => (
        <Star
          key={i}
          className={`${size} ${i < count ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
        />
      ))}
    </div>
  );
}

function BackButton({
  label,
  onClick,
  isRtl,
}: {
  label: string;
  onClick: () => void;
  isRtl: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
      <span>{label}</span>
    </button>
  );
}

function ScreenHeader({
  title,
  subtitle,
  backLabel,
  onBack,
  isRtl,
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  backLabel: string;
  onBack: () => void;
  isRtl: boolean;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
      <div className="flex items-center gap-3 min-w-0">
        <BackButton label={backLabel} onClick={onBack} isRtl={isRtl} />
        <div className="min-w-0">
          <h1 className="font-display text-lg md:text-2xl font-semibold text-white truncate">{title}</h1>
          {subtitle && <p className="text-xs text-slate-400 truncate">{subtitle}</p>}
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}

/* ==================== SPLASH SCREEN ==================== */
export function SplashScreen({
  t,
  onEnter,
  lang,
  onToggleLang,
}: {
  t: Translations;
  onEnter: () => void;
  lang: Language;
  onToggleLang: () => void;
}) {
  return (
    <div className="relative h-full w-full flex flex-col justify-between overflow-hidden bg-[#080c17]">
      <img
        src={HERO_KEYART_URL}
        alt="Mind Trap sanctuary chamber"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080c17] via-[#080c17]/65 to-[#080c17]/40" />

      <div className="relative z-10 flex items-center justify-between px-6 py-5">
        <span className="font-display text-sm font-semibold tracking-widest text-slate-200 whitespace-nowrap">
          {t.appName}
        </span>
        <button
          onClick={onToggleLang}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-blue-400" />
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
        </button>
      </div>

      <div className="relative z-10 px-6 pb-14 md:pb-20 max-w-2xl mx-auto w-full text-center">
        <div className="mx-auto mb-6 w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden border border-amber-400/30 shadow-2xl">
          <img
            src={EMBLEM_ART_URL}
            alt="Mind Trap emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight text-balance">
          {t.appName}
        </h1>
        <p className="mt-3 text-base md:text-lg text-slate-300 text-balance">{t.tagline}</p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onEnter}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base transition-colors cursor-pointer whitespace-nowrap min-h-[48px]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.enterSanctuary}</span>
          </button>
        </div>

        <p className="mt-6 text-xs text-slate-400">{t.roadmapNote}</p>
      </div>
    </div>
  );
}

/* ==================== MAIN MENU ==================== */
export function MainMenuScreen({
  t,
  progress,
  onNavigate,
  onQuickPlay,
  onToggleLang,
  activeChallenge,
}: {
  t: Translations;
  progress: PlayerProgress;
  onNavigate: (s: Screen) => void;
  onQuickPlay: (id: PuzzleId) => void;
  onToggleLang: () => void;
  activeChallenge: ChallengeParam | null;
}) {
  const isRtl = progress.settings.language === 'ar';
  const totalStars = getTotalStars(progress);
  const completedCount = getCompletedCampaignCount(progress);
  const lvInfo = getPlayerLevel(progress.xp);
  const nextPuzzleId =
    CAMPAIGN_ORDER.find((id) => !progress.levels[id]?.completed) ?? 'impossible-room';

  return (
    <div className="relative h-full w-full flex flex-col justify-between overflow-hidden pointer-events-none">
      {/* Subtle top scrim so live 3D chamber shines through center */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080c17]/75 via-[#080c17]/15 to-[#080c17]/90 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 pointer-events-auto flex items-center justify-between gap-4 px-5 md:px-8 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={EMBLEM_ART_URL}
            alt=""
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
          />
          <span className="font-display text-lg md:text-xl font-bold text-white whitespace-nowrap shrink-0">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm text-slate-200 font-mono-num shrink-0">
          <span className="hidden sm:inline whitespace-nowrap">
            {t.levelShort} {lvInfo.level}
          </span>
          <span className="hidden sm:inline text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {totalStars}
          </span>
          <button
            onClick={onToggleLang}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            {progress.settings.language === 'en' ? 'AR' : 'EN'}
          </button>
          <button
            onClick={() => onNavigate('settings')}
            aria-label={t.settings}
            className="p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Bottom Docked Menu Area — keeping central 3D scene completely unobstructed */}
      <div className="relative z-10 pointer-events-auto px-5 md:px-8 pb-7 md:pb-10 max-w-5xl w-full mx-auto">
        {activeChallenge && (
          <div className="mb-4 p-3.5 rounded-xl mt-surface-elevated flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-amber-400 font-medium">{t.challengeBanner}</div>
              <div className="text-sm text-white truncate">
                {activeChallenge.challengerName} · {t.levelsMeta[activeChallenge.levelId].title} ·{' '}
                <span className="font-mono-num">{formatTime(activeChallenge.targetTimeSec)}</span>
              </div>
            </div>
            <button
              onClick={() => onQuickPlay(activeChallenge.levelId)}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.play}
            </button>
          </div>
        )}

        <div className="mb-5">
          <p className="text-xs text-slate-300 mb-1">
            {t.roomsCleared} <span className="font-mono-num text-white">{completedCount} / 5</span>
            <span className="mx-2 text-slate-500" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-300">{t.tagline}</span>
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <button
            onClick={() => onQuickPlay(nextPuzzleId)}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base transition-colors whitespace-nowrap cursor-pointer min-h-[48px]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{completedCount > 0 ? t.continuePlay : t.play}</span>
            <span className="text-blue-200 font-normal text-sm hidden sm:inline">
              · {t.levelsMeta[nextPuzzleId].title}
            </span>
          </button>

          <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
            <button
              onClick={() => onNavigate('worlds')}
              className="mt-surface hover:bg-white/10 px-4 py-3 rounded-xl text-sm font-medium text-slate-100 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer min-h-[48px]"
            >
              <Compass className="w-4 h-4 text-blue-400 shrink-0" />
              <span>{t.worlds}</span>
            </button>
            <button
              onClick={() => onNavigate('daily')}
              className="mt-surface hover:bg-white/10 px-4 py-3 rounded-xl text-sm font-medium text-slate-100 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer min-h-[48px]"
            >
              <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{t.dailyChallenge}</span>
            </button>
            <button
              onClick={() => onNavigate('leaderboard')}
              className="mt-surface hover:bg-white/10 px-4 py-3 rounded-xl text-sm font-medium text-slate-100 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer min-h-[48px]"
            >
              <Trophy className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{t.leaderboard}</span>
            </button>
            <button
              onClick={() => onNavigate('profile')}
              className="mt-surface hover:bg-white/10 px-4 py-3 rounded-xl text-sm font-medium text-slate-100 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer min-h-[48px]"
            >
              <User className="w-4 h-4 text-slate-300 shrink-0" />
              <span>{t.profile}</span>
            </button>
          </nav>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
          <span>{t.offlineBadge}</span>
          <span className={isRtl ? 'order-first' : ''}>{t.roadmapNote}</span>
        </div>
      </div>
    </div>
  );
}

/* ==================== WORLD SELECTION ==================== */
export function WorldsScreen({
  t,
  progress,
  onSelectWorld,
  onPlayLevel,
  onBack,
}: {
  t: Translations;
  progress: PlayerProgress;
  onSelectWorld: (id: WorldId) => void;
  onPlayLevel: (id: PuzzleId) => void;
  onBack: () => void;
}) {
  const isRtl = progress.settings.language === 'ar';
  return (
    <div className="h-full w-full flex flex-col bg-[#080c17] overflow-hidden">
      <ScreenHeader
        title={t.worlds}
        subtitle={t.roadmapNote}
        backLabel={t.back}
        onBack={onBack}
        isRtl={isRtl}
      />

      <div className="flex-1 overflow-y-auto mt-scroll px-5 md:px-8 py-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {WORLDS.map((w) => {
            const meta = t.worldsMeta[w.id];
            const firstLvId = w.levelIds[0];
            const lvProgress = progress.levels[firstLvId];
            const isImpossible = w.id === 'master';
            return (
              <div
                key={w.id}
                onClick={() => onSelectWorld(w.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectWorld(w.id)}
                className="group relative rounded-2xl overflow-hidden mt-surface hover:border-blue-400/45 transition-colors cursor-pointer flex flex-col"
              >
                {isImpossible && (
                  <div className="h-32 w-full relative overflow-hidden">
                    <img
                      src={IMPOSSIBLE_ART_URL}
                      alt={meta.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b101e] via-[#0b101e]/40 to-transparent" />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span>
                        0{w.order}. {t.levelsMeta[firstLvId].subtitle.split('·')[1]?.trim() || t.categories[getLevelById(firstLvId).category]}
                      </span>
                      <StarRow count={lvProgress?.stars || 0} size="w-3.5 h-3.5" />
                    </div>
                    <h2 className="font-display text-xl font-semibold text-white">{meta.name}</h2>
                    <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{meta.desc}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                    <span className="text-slate-400 font-mono-num">
                      {lvProgress?.completed ? '1 / 1' : '0 / 1'} · {t.bestLabel}:{' '}
                      {lvProgress?.bestTimeSec ? formatTime(lvProgress.bestTimeSec) : '—'}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayLevel(firstLvId);
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.play}</span>
                      <ChevronRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== LEVEL SELECTION ==================== */
export function LevelsScreen({
  t,
  worldId,
  progress,
  onPlayLevel,
  onBack,
}: {
  t: Translations;
  worldId: WorldId;
  progress: PlayerProgress;
  onPlayLevel: (id: PuzzleId) => void;
  onBack: () => void;
}) {
  const isRtl = progress.settings.language === 'ar';
  const world = WORLDS.find((w) => w.id === worldId) ?? WORLDS[0];
  const worldLevels = LEVELS.filter((l) => l.worldId === world.id && !l.isDaily);

  return (
    <div className="h-full w-full flex flex-col bg-[#080c17] overflow-hidden">
      <ScreenHeader
        title={t.worldsMeta[world.id].name}
        subtitle={t.worldsMeta[world.id].desc}
        backLabel={t.back}
        onBack={onBack}
        isRtl={isRtl}
      />

      <div className="flex-1 overflow-y-auto mt-scroll px-5 md:px-8 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {worldLevels.map((lv) => {
            const meta = t.levelsMeta[lv.id];
            const lp = progress.levels[lv.id];
            return (
              <div
                key={lv.id}
                className="p-6 rounded-2xl mt-surface flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                    <span className="font-mono-num">0{lv.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.categories[lv.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">+{lv.xpReward} {t.xpLabel}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-white">{meta.title}</h2>
                  <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{meta.objective}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
                    <StarRow count={lp?.stars || 0} />
                    <span className="font-mono-num">
                      {t.bestLabel}: {lp?.bestTimeSec ? formatTime(lp.bestTimeSec) : '—'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onPlayLevel(lv.id)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t.play}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== DAILY CHALLENGE SCREEN ==================== */
export function DailyScreen({
  t,
  progress,
  onPlayDaily,
  onBack,
}: {
  t: Translations;
  progress: PlayerProgress;
  onPlayDaily: () => void;
  onBack: () => void;
}) {
  const isRtl = progress.settings.language === 'ar';
  const today = getTodayDateKey();
  const doneToday = progress.dailyCompletedDates.includes(today);
  const dailyProg = progress.levels['daily-cipher'];

  return (
    <div className="h-full w-full flex flex-col bg-[#080c17] overflow-hidden">
      <ScreenHeader
        title={t.dailyChallenge}
        subtitle={`${t.dailyDateLabel} · ${today}`}
        backLabel={t.back}
        onBack={onBack}
        isRtl={isRtl}
      />

      <div className="flex-1 overflow-y-auto mt-scroll px-5 md:px-8 py-8">
        <div className="max-w-2xl mx-auto rounded-2xl overflow-hidden mt-surface">
          <div className="relative h-48 w-full overflow-hidden">
            <img
              src={HERO_KEYART_URL}
              alt="Daily Cipher chamber"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b101e] via-[#0b101e]/40 to-transparent" />
            <div className="absolute bottom-4 inset-x-6 flex items-end justify-between gap-4">
              <div>
                <div className="text-xs text-amber-400 font-medium font-mono-num">{today}</div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                  {t.levelsMeta['daily-cipher'].title}
                </h2>
              </div>
              {doneToday && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 whitespace-nowrap">
                  <Check className="w-4 h-4" />
                  <span>{t.dailyCompletedToday}</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-6 space-y-6">
            <p className="text-sm text-slate-300 leading-relaxed">{t.dailySubtitle}</p>

            <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10 text-center">
              <div>
                <div className="text-xs text-slate-400">{t.streakLabel}</div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-amber-400 inline-flex items-center gap-1">
                  <Flame className="w-4 h-4" />
                  {progress.dailyStreak}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">{t.bestLabel}</div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-white">
                  {dailyProg?.bestTimeSec ? formatTime(dailyProg.bestTimeSec) : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">{t.starsLabel}</div>
                <div className="mt-2 flex justify-center">
                  <StarRow count={dailyProg?.stars || 0} />
                </div>
              </div>
            </div>

            <button
              onClick={onPlayDaily}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-base transition-colors cursor-pointer min-h-[48px]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.dailyPlayNow}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== LEADERBOARD / RECORDS ==================== */
export function LeaderboardScreen({
  t,
  progress,
  onShareBest,
  onBack,
}: {
  t: Translations;
  progress: PlayerProgress;
  onShareBest: (levelId: PuzzleId, timeSec: number, stars: number) => void;
  onBack: () => void;
}) {
  const isRtl = progress.settings.language === 'ar';
  const [filter, setFilter] = useState<'all' | PuzzleId>('all');

  const records = progress.runHistory
    .filter((r) => filter === 'all' || r.levelId === filter)
    .sort((a, b) => b.score - a.score || a.timeSec - b.timeSec)
    .slice(0, 20);

  return (
    <div className="h-full w-full flex flex-col bg-[#080c17] overflow-hidden">
      <ScreenHeader
        title={t.leaderboard}
        subtitle={t.offlineBadge}
        backLabel={t.back}
        onBack={onBack}
        isRtl={isRtl}
      />

      <div className="flex-1 overflow-y-auto mt-scroll px-5 md:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-5">
          <p className="text-xs text-slate-400 leading-relaxed">{t.offlineNote}</p>

          {/* Interactive filter bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'mt-surface text-slate-300 hover:text-white'
              }`}
            >
              {t.allRoomsFilter}
            </button>
            {LEVELS.map((lv) => (
              <button
                key={lv.id}
                onClick={() => setFilter(lv.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  filter === lv.id ? 'bg-blue-600 text-white' : 'mt-surface text-slate-300 hover:text-white'
                }`}
              >
                {t.levelsMeta[lv.id].title}
              </button>
            ))}
          </div>

          {records.length === 0 ? (
            <div className="p-10 rounded-2xl mt-surface text-center text-sm text-slate-400">
              {t.noRecordsYet}
            </div>
          ) : (
            <div className="rounded-2xl mt-surface overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/10 text-xs text-slate-400">
                  <tr>
                    <th className="py-3 px-4 text-start font-medium">{t.rankCol}</th>
                    <th className="py-3 px-4 text-start font-medium">{t.roomCol}</th>
                    <th className="py-3 px-4 text-start font-medium">{t.timeCol}</th>
                    <th className="py-3 px-4 text-start font-medium">{t.scoreCol}</th>
                    <th className="py-3 px-4 text-end font-medium">{t.starsLabel}</th>
                    <th className="py-3 px-4 text-end font-medium" aria-label={t.shareChallenge} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {records.map((r, i) => (
                    <tr key={r.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-mono-num text-slate-400">{i + 1}</td>
                      <td className="py-3 px-4 text-white whitespace-nowrap">
                        {t.levelsMeta[r.levelId].title}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-slate-200">
                        {formatTime(r.timeSec)}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-blue-300 font-medium">
                        {r.score}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <StarRow count={r.stars} size="w-3.5 h-3.5" />
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          onClick={() => onShareBest(r.levelId, r.timeSec, r.stars)}
                          aria-label={t.shareChallenge}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== PROFILE SCREEN ==================== */
export function ProfileScreen({
  t,
  progress,
  onSaveName,
  onSelectTheme,
  onBack,
}: {
  t: Translations;
  progress: PlayerProgress;
  onSaveName: (name: string) => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onBack: () => void;
}) {
  const isRtl = progress.settings.language === 'ar';
  const [nameInput, setNameInput] = useState(progress.playerName);
  const lvInfo = getPlayerLevel(progress.xp);
  const totalStars = getTotalStars(progress);

  return (
    <div className="h-full w-full flex flex-col bg-[#080c17] overflow-hidden">
      <ScreenHeader
        title={t.profile}
        subtitle={`${t.levelShort} ${lvInfo.level} · ${progress.xp} ${t.xpLabel}`}
        backLabel={t.back}
        onBack={onBack}
        isRtl={isRtl}
      />

      <div className="flex-1 overflow-y-auto mt-scroll px-5 md:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Player Identity & XP bar */}
          <div className="p-6 rounded-2xl mt-surface flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={EMBLEM_ART_URL}
              alt=""
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-amber-400/30 shrink-0"
            />
            <div className="flex-1 min-w-0 w-full">
              <label className="block text-xs text-slate-400 mb-1.5" htmlFor="player-name-input">
                {t.profileNameLabel}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="player-name-input"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={18}
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-lg bg-[#080c17] border border-white/15 text-sm text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => onSaveName(nameInput.trim() || 'Seeker')}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  {t.saveName}
                </button>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-400 font-mono-num mb-1.5">
                  <span>
                    {t.levelShort} {lvInfo.level}
                  </span>
                  <span>
                    {lvInfo.currentXp} / {lvInfo.nextXp} {t.xpLabel}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.round(lvInfo.ratio * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Unlockable Chamber Themes */}
          <section>
            <h2 className="font-display text-base font-semibold text-white mb-3">
              {t.chamberTheme}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {THEMES.map((theme) => {
                const unlocked = progress.unlockedThemes.includes(theme.id) || totalStars >= theme.requiredStars;
                const active = progress.selectedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    disabled={!unlocked}
                    onClick={() => unlocked && onSelectTheme(theme.id)}
                    className={`p-4 rounded-xl mt-surface text-start transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      active ? 'border-blue-400' : 'hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="w-5 h-5 rounded-full border border-white/20"
                        style={{ backgroundColor: theme.accentHex }}
                      />
                      <span
                        className="w-5 h-5 rounded-full border border-white/20"
                        style={{ backgroundColor: theme.metalHex }}
                      />
                    </div>
                    <div className="text-sm font-medium text-white">{t.themesMeta[theme.id]}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {active
                        ? t.activeTheme
                        : unlocked
                        ? t.equipTheme
                        : t.unlockAtStars.replace('{n}', String(theme.requiredStars))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Achievements */}
          <section>
            <h2 className="font-display text-base font-semibold text-white mb-3">
              {t.achievementsTitle}{' '}
              <span className="font-mono-num text-xs text-slate-400 font-normal">
                {progress.achievements.length} / {ACHIEVEMENTS.length}
              </span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((a) => {
                const earned = progress.achievements.includes(a.id);
                const meta = t.achievementsMeta[a.id];
                return (
                  <div
                    key={a.id}
                    className={`p-4 rounded-xl mt-surface flex items-start gap-3.5 ${
                      earned ? 'border-amber-400/35' : 'opacity-55'
                    }`}
                  >
                    <div
                      className={`p-2.5 rounded-lg shrink-0 ${
                        earned ? 'bg-amber-500/15 text-amber-400' : 'bg-white/5 text-slate-500'
                      }`}
                    >
                      {earned ? (
                        <AchievementIcon iconKey={a.iconKey} className="w-5 h-5" />
                      ) : (
                        <Lock className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white">{meta.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{meta.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ==================== SETTINGS SCREEN ==================== */
export function SettingsScreen({
  t,
  progress,
  onUpdateSettings,
  onResetProgress,
  onBack,
}: {
  t: Translations;
  progress: PlayerProgress;
  onUpdateSettings: (patch: Partial<PlayerProgress['settings']>) => void;
  onResetProgress: () => void;
  onBack: () => void;
}) {
  const isRtl = progress.settings.language === 'ar';
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="h-full w-full flex flex-col bg-[#080c17] overflow-hidden">
      <ScreenHeader
        title={t.settings}
        backLabel={t.back}
        onBack={onBack}
        isRtl={isRtl}
      />

      <div className="flex-1 overflow-y-auto mt-scroll px-5 md:px-8 py-6">
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="rounded-2xl mt-surface divide-y divide-white/10">
            {/* Language */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="text-sm font-medium text-white">{t.languageLabel}</div>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#080c17]">
                {(['en', 'ar'] as Language[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => onUpdateSettings({ language: code })}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      progress.settings.language === code
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {code === 'en' ? 'English' : 'العربية'}
                  </button>
                ))}
              </div>
            </div>

            {/* Graphics Quality */}
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm font-medium text-white">{t.graphicsQuality}</div>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#080c17]">
                {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    onClick={() => onUpdateSettings({ graphics: q })}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      progress.settings.graphics === q
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {q === 'low' ? t.graphicsLow : q === 'medium' ? t.graphicsMedium : t.graphicsHigh}
                  </button>
                ))}
              </div>
            </div>

            {/* Music */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="text-sm font-medium text-white inline-flex items-center gap-2">
                {progress.settings.musicEnabled ? (
                  <Volume2 className="w-4 h-4 text-blue-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
                <span>{t.musicLabel}</span>
              </div>
              <button
                onClick={() => onUpdateSettings({ musicEnabled: !progress.settings.musicEnabled })}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  progress.settings.musicEnabled
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {progress.settings.musicEnabled ? t.onLabel : t.offLabel}
              </button>
            </div>

            {/* SFX */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="text-sm font-medium text-white">{t.sfxLabel}</div>
              <button
                onClick={() => onUpdateSettings({ sfxEnabled: !progress.settings.sfxEnabled })}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  progress.settings.sfxEnabled
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {progress.settings.sfxEnabled ? t.onLabel : t.offLabel}
              </button>
            </div>

            {/* Reduced motion */}
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="text-sm font-medium text-white">{t.reducedMotionLabel}</div>
              <button
                onClick={() => onUpdateSettings({ reducedMotion: !progress.settings.reducedMotion })}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  progress.settings.reducedMotion
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {progress.settings.reducedMotion ? t.onLabel : t.offLabel}
              </button>
            </div>
          </div>

          {/* Transparent Backend / Unity 6 export info */}
          <div className="p-5 rounded-2xl mt-surface space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Shield className="w-4 h-4 text-blue-400" />
              <span>{t.backendSetupTitle}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{t.backendSetupBody}</p>
          </div>

          {/* Reset Progress */}
          <div className="p-5 rounded-2xl mt-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {confirmReset ? (
              <>
                <span className="text-sm text-rose-300">{t.resetConfirm}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.confirmYes}
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-4 py-2 rounded-lg bg-white/10 text-slate-200 text-xs font-medium cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="text-sm text-slate-300">{t.resetProgress}</span>
                <button
                  onClick={() => setConfirmReset(true)}
                  className="px-4 py-2 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {t.resetProgress}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== PAUSE OVERLAY ==================== */
export function PauseOverlay({
  t,
  onResume,
  onRestart,
  onSettings,
  onMenu,
}: {
  t: Translations;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMenu: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080c17]/75 px-5">
      <div className="w-full max-w-sm p-6 rounded-2xl mt-surface-elevated space-y-5 text-center">
        <h2 className="font-display text-2xl font-bold text-white">{t.pausedTitle}</h2>
        <div className="space-y-2.5">
          <button
            onClick={onResume}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm cursor-pointer min-h-[44px]"
          >
            {t.resume}
          </button>
          <button
            onClick={onRestart}
            className="w-full py-3 rounded-xl mt-surface hover:bg-white/10 text-slate-100 font-medium text-sm cursor-pointer min-h-[44px]"
          >
            {t.restart}
          </button>
          <button
            onClick={onSettings}
            className="w-full py-3 rounded-xl mt-surface hover:bg-white/10 text-slate-100 font-medium text-sm cursor-pointer min-h-[44px]"
          >
            {t.settings}
          </button>
          <button
            onClick={onMenu}
            className="w-full py-3 rounded-xl text-slate-400 hover:text-white text-sm font-medium cursor-pointer min-h-[44px]"
          >
            {t.menu}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== VICTORY OVERLAY ==================== */
export function VictoryOverlay({
  t,
  result,
  onNext,
  onReplay,
  onShare,
  onMenu,
  hasNext,
}: {
  t: Translations;
  result: PuzzleResultPayload;
  onNext: () => void;
  onReplay: () => void;
  onShare: () => void;
  onMenu: () => void;
  hasNext: boolean;
}) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080c17]/78 px-5 overflow-y-auto py-8">
      <div className="w-full max-w-md p-6 md:p-7 rounded-2xl mt-surface-elevated space-y-5 text-center">
        <div>
          <div className="text-xs text-amber-400 font-medium mb-1">
            {t.levelsMeta[result.levelId].title}
          </div>
          <h2 className="font-display text-3xl font-bold text-white">{t.victoryTitle}</h2>
          <p className="text-sm text-slate-300 mt-1">{t.victorySubtitle}</p>
        </div>

        <div className="flex justify-center py-1">
          <StarRow count={result.stars} size="w-9 h-9" />
        </div>

        {result.isNewBest && (
          <div className="text-xs font-semibold text-amber-400">{t.newBest}</div>
        )}
        {result.beatChallenge === true && (
          <div className="text-xs font-semibold text-emerald-400">{t.beatFriend}</div>
        )}
        {result.beatChallenge === false && (
          <div className="text-xs font-medium text-slate-300">{t.friendHeldLead}</div>
        )}

        <div className="grid grid-cols-3 gap-3 py-4 border-y border-white/10">
          <div>
            <div className="text-xs text-slate-400">{t.timeLabel}</div>
            <div className="font-mono-num text-lg font-semibold text-white mt-0.5">
              {formatTime(result.timeSec)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">{t.movesLabel}</div>
            <div className="font-mono-num text-lg font-semibold text-white mt-0.5">
              {result.moves}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">{t.xpLabel}</div>
            <div className="font-mono-num text-lg font-semibold text-blue-300 mt-0.5">
              +{result.xpGained}
            </div>
          </div>
        </div>

        {result.newAchievements.length > 0 && (
          <div className="text-xs text-amber-300 space-y-1">
            {result.newAchievements.map((id) => (
              <div key={id}>
                {t.achievementsTitle}: {t.achievementsMeta[id]?.title}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2.5">
          {hasNext ? (
            <button
              onClick={onNext}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm cursor-pointer min-h-[46px]"
            >
              {t.nextRoom}
            </button>
          ) : (
            <button
              onClick={onMenu}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm cursor-pointer min-h-[46px]"
            >
              {t.menu}
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onShare}
              className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl mt-surface hover:bg-white/10 text-amber-300 font-medium text-sm cursor-pointer min-h-[44px]"
            >
              <Share2 className="w-4 h-4" />
              <span>{t.shareChallenge}</span>
            </button>
            <button
              onClick={onReplay}
              className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl mt-surface hover:bg-white/10 text-slate-100 font-medium text-sm cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.replay}</span>
            </button>
          </div>
          {hasNext && (
            <button
              onClick={onMenu}
              className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              {t.menu}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== FAILURE OVERLAY ==================== */
export function FailureOverlay({
  t,
  reasonKey,
  onRetry,
  onMenu,
}: {
  t: Translations;
  reasonKey: string;
  onRetry: () => void;
  onMenu: () => void;
}) {
  const reasonText =
    reasonKey === 'reasonTimeout' ? t.reasonTimeout : t.reasonOutOfLives;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080c17]/78 px-5">
      <div className="w-full max-w-sm p-6 rounded-2xl mt-surface-elevated space-y-5 text-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-rose-400">{t.failureTitle}</h2>
          <p className="text-sm text-slate-300 mt-1.5">{reasonText}</p>
        </div>
        <div className="space-y-2.5">
          <button
            onClick={onRetry}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm cursor-pointer min-h-[46px]"
          >
            {t.restart}
          </button>
          <button
            onClick={onMenu}
            className="w-full py-2.5 rounded-xl mt-surface hover:bg-white/10 text-slate-200 text-sm font-medium cursor-pointer min-h-[44px]"
          >
            {t.menu}
          </button>
        </div>
      </div>
    </div>
  );
}
