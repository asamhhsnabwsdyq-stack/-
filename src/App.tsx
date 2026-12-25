import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Heart,
  Lightbulb,
  Pause,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MindTrapViewport } from './components/MindTrapViewport';
import {
  DailyScreen,
  FailureOverlay,
  LeaderboardScreen,
  LevelsScreen,
  MainMenuScreen,
  PauseOverlay,
  ProfileScreen,
  SettingsScreen,
  SplashScreen,
  VictoryOverlay,
  WorldsScreen,
} from './components/Screens';
import { soundEngine } from './game/audio';
import { CAMPAIGN_ORDER, getLevelById } from './game/data';
import { TRANSLATIONS, getDir } from './game/i18n';
import {
  applyRunResult,
  buildChallengeUrl,
  loadProgress,
  parseChallengeFromUrl,
  resetStoredProgress,
  saveProgress,
} from './game/storage';
import type {
  ChallengeParam,
  PlayerProgress,
  PuzzleHudState,
  PuzzleId,
  PuzzleResultPayload,
  SceneCallbacks,
  Screen,
  ThemeId,
  WorldId,
} from './game/types';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>('splash');
  const [returnScreen, setReturnScreen] = useState<Screen>('menu');
  const [selectedWorld, setSelectedWorld] = useState<WorldId>('beginning');
  const [activePuzzleId, setActivePuzzleId] = useState<PuzzleId>('triad-lock');
  const [runKey, setRunKey] = useState(0);
  const [moves, setMoves] = useState(0);
  const [hud, setHud] = useState<PuzzleHudState>({
    progressLabel: '0 / 3',
    progressRatio: 0,
    statusKey: 'alignRings',
  });
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [resetCamTrigger, setResetCamTrigger] = useState(0);
  const [hintUsedStep, setHintUsedStep] = useState(0);
  const [hintTrigger, setHintTrigger] = useState<{ step: number; seq: number } | null>(null);
  const [activeHintBanner, setActiveHintBanner] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<PuzzleResultPayload | null>(null);
  const [failureReason, setFailureReason] = useState('reasonOutOfLives');
  const [toast, setToast] = useState<string | null>(null);
  const [activeChallenge, setActiveChallenge] = useState<ChallengeParam | null>(() =>
    parseChallengeFromUrl()
  );

  const toastTimerRef = useRef<number | null>(null);
  const progressRef = useRef(progress);
  const activeChallengeRef = useRef(activeChallenge);
  const activePuzzleRef = useRef(activePuzzleId);

  progressRef.current = progress;
  activeChallengeRef.current = activeChallenge;
  activePuzzleRef.current = activePuzzleId;

  const lang = progress.settings.language;
  const t = TRANSLATIONS[lang];

  // Sync document dir & lang for real Arabic RTL layout
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = getDir(lang);
  }, [lang]);

  // Sync Web Audio preferences
  useEffect(() => {
    soundEngine.configure(progress.settings.sfxEnabled, progress.settings.musicEnabled);
  }, [progress.settings.sfxEnabled, progress.settings.musicEnabled]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const updateSettings = useCallback((patch: Partial<PlayerProgress['settings']>) => {
    setProgress((prev) => {
      const next: PlayerProgress = {
        ...prev,
        settings: { ...prev.settings, ...patch },
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const toggleLanguage = useCallback(() => {
    soundEngine.click();
    updateSettings({ language: progressRef.current.settings.language === 'en' ? 'ar' : 'en' });
  }, [updateSettings]);

  const startLevel = useCallback((id: PuzzleId) => {
    soundEngine.unlock();
    soundEngine.click();
    setActivePuzzleId(id);
    setRunKey((k) => k + 1);
    setMoves(0);
    setHintUsedStep(0);
    setHintTrigger(null);
    setActiveHintBanner(null);
    setLastResult(null);
    setHudCollapsed(false);
    setScreen('play');
  }, []);

  const sceneCallbacks = useMemo<SceneCallbacks>(
    () => ({
      onHudUpdate: (nextHud) => setHud(nextHud),
      onMove: (nextMoves) => setMoves(nextMoves),
      onSolved: (timeSec, totalMoves, bonusPenalty = 0) => {
        const { next, result } = applyRunResult(
          progressRef.current,
          activePuzzleRef.current,
          timeSec,
          totalMoves,
          bonusPenalty,
          activeChallengeRef.current
        );
        setProgress(next);
        setLastResult(result);
        setScreen('victory');
      },
      onFailed: (reasonKey) => {
        setFailureReason(reasonKey);
        setScreen('failure');
      },
      onHintText: (stepStr) => {
        const idx = Math.max(0, Math.min(2, Number(stepStr) || 0));
        const currentLang = progressRef.current.settings.language;
        const hintLine = TRANSLATIONS[currentLang].levelsMeta[activePuzzleRef.current].hints[idx];
        setActiveHintBanner(hintLine);
      },
    }),
    []
  );

  const handleRequestHint = () => {
    soundEngine.unlock();
    soundEngine.hint();
    const maxHints = getLevelById(activePuzzleId).hintCount;
    const step = Math.min(hintUsedStep, maxHints - 1);
    setHintTrigger({ step, seq: Date.now() });
    setHintUsedStep((prev) => Math.min(maxHints, prev + 1));
    setProgress((prev) => {
      const next = { ...prev, hintsUsedTotal: prev.hintsUsedTotal + 1 };
      saveProgress(next);
      return next;
    });
  };

  const handleShareChallenge = async (levelId: PuzzleId, timeSec: number, stars: number) => {
    soundEngine.click();
    const url = buildChallengeUrl(levelId, timeSec, stars, progress.playerName);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(t.challengeCopied);
    } catch {
      showToast(url);
    }
  };

  const handleResetProgress = () => {
    const fresh = resetStoredProgress();
    setProgress(fresh);
    setActiveChallenge(null);
    soundEngine.click();
  };

  const handleSaveName = (name: string) => {
    soundEngine.click();
    setProgress((prev) => {
      const next = { ...prev, playerName: name };
      saveProgress(next);
      return next;
    });
  };

  const handleSelectTheme = (themeId: ThemeId) => {
    soundEngine.click();
    setProgress((prev) => {
      const next = { ...prev, selectedTheme: themeId };
      saveProgress(next);
      return next;
    });
  };

  const isMenuBackdrop = screen === 'menu';
  const showViewport =
    screen === 'menu' ||
    screen === 'play' ||
    screen === 'pause' ||
    screen === 'victory' ||
    screen === 'failure';

  const currentIdx = CAMPAIGN_ORDER.indexOf(activePuzzleId);
  const hasNextCampaignRoom = currentIdx >= 0 && currentIdx < CAMPAIGN_ORDER.length - 1;
  const nextCampaignRoomId = hasNextCampaignRoom ? CAMPAIGN_ORDER[currentIdx + 1] : null;
  const activeLevelMeta = t.levelsMeta[activePuzzleId];
  const statusText = t.hudStatus[hud.statusKey] ?? '';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#080c17] select-none">
      {/* Live 3D WebGL Viewport (isolated mount outside HUD re-renders) */}
      {showViewport && (
        <div className="absolute inset-0 z-0">
          <MindTrapViewport
            puzzleId={isMenuBackdrop ? 'triad-lock' : activePuzzleId}
            runKey={isMenuBackdrop ? 0 : runKey}
            themeId={progress.selectedTheme}
            graphics={progress.settings.graphics}
            isPaused={screen === 'pause' || screen === 'victory' || screen === 'failure'}
            isMenuBackdrop={isMenuBackdrop}
            resetCamTrigger={resetCamTrigger}
            hintTrigger={hintTrigger}
            callbacks={sceneCallbacks}
            fallbackTitle={t.webglFallbackTitle}
            fallbackBody={t.webglFallbackBody}
          />
        </div>
      )}

      {/* SPLASH */}
      {screen === 'splash' && (
        <div className="relative z-20 h-full w-full">
          <SplashScreen
            t={t}
            lang={lang}
            onToggleLang={toggleLanguage}
            onEnter={() => {
              soundEngine.unlock();
              soundEngine.click();
              if (activeChallenge) {
                startLevel(activeChallenge.levelId);
              } else {
                setScreen('menu');
              }
            }}
          />
        </div>
      )}

      {/* MAIN MENU over live rotating 3D chamber */}
      {screen === 'menu' && (
        <div className="relative z-10 h-full w-full pointer-events-none">
          <MainMenuScreen
            t={t}
            progress={progress}
            activeChallenge={activeChallenge}
            onToggleLang={toggleLanguage}
            onQuickPlay={startLevel}
            onNavigate={(dest) => {
              soundEngine.click();
              if (dest === 'settings') setReturnScreen('menu');
              setScreen(dest);
            }}
          />
        </div>
      )}

      {/* WORLDS */}
      {screen === 'worlds' && (
        <div className="relative z-20 h-full w-full">
          <WorldsScreen
            t={t}
            progress={progress}
            onBack={() => {
              soundEngine.click();
              setScreen('menu');
            }}
            onSelectWorld={(wId) => {
              soundEngine.click();
              setSelectedWorld(wId);
              setScreen('levels');
            }}
            onPlayLevel={startLevel}
          />
        </div>
      )}

      {/* LEVELS */}
      {screen === 'levels' && (
        <div className="relative z-20 h-full w-full">
          <LevelsScreen
            t={t}
            worldId={selectedWorld}
            progress={progress}
            onBack={() => {
              soundEngine.click();
              setScreen('worlds');
            }}
            onPlayLevel={startLevel}
          />
        </div>
      )}

      {/* DAILY CHALLENGE */}
      {screen === 'daily' && (
        <div className="relative z-20 h-full w-full">
          <DailyScreen
            t={t}
            progress={progress}
            onBack={() => {
              soundEngine.click();
              setScreen('menu');
            }}
            onPlayDaily={() => startLevel('daily-cipher')}
          />
        </div>
      )}

      {/* LEADERBOARD / RECORDS */}
      {screen === 'leaderboard' && (
        <div className="relative z-20 h-full w-full">
          <LeaderboardScreen
            t={t}
            progress={progress}
            onBack={() => {
              soundEngine.click();
              setScreen('menu');
            }}
            onShareBest={(id, timeSec, stars) => handleShareChallenge(id, timeSec, stars)}
          />
        </div>
      )}

      {/* PROFILE */}
      {screen === 'profile' && (
        <div className="relative z-20 h-full w-full">
          <ProfileScreen
            t={t}
            progress={progress}
            onSaveName={handleSaveName}
            onSelectTheme={handleSelectTheme}
            onBack={() => {
              soundEngine.click();
              setScreen('menu');
            }}
          />
        </div>
      )}

      {/* SETTINGS */}
      {screen === 'settings' && (
        <div className="relative z-20 h-full w-full">
          <SettingsScreen
            t={t}
            progress={progress}
            onUpdateSettings={updateSettings}
            onResetProgress={handleResetProgress}
            onBack={() => {
              soundEngine.click();
              setScreen(returnScreen);
            }}
          />
        </div>
      )}

      {/* GAMEPLAY HUD — Top bar + Collapsible Bottom Dock, zero side panels! */}
      {(screen === 'play' || screen === 'pause' || screen === 'victory' || screen === 'failure') && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 md:p-5">
          {/* Top HUD */}
          <div className="flex items-start justify-between gap-3">
            <div className="pointer-events-auto mt-surface rounded-xl px-3.5 py-2.5 min-w-0 max-w-[70vw] sm:max-w-md">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="truncate">{activeLevelMeta.subtitle}</span>
                {hud.uvActive && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-purple-300 font-medium whitespace-nowrap">UV</span>
                  </>
                )}
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-white truncate">
                {activeLevelMeta.title}
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs text-slate-300 font-mono-num">
                <span className="text-blue-300 font-medium">{hud.progressLabel}</span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span>
                  {t.movesLabel}: {moves}
                </span>
                {typeof hud.timerSec === 'number' && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className={hud.timerSec <= 5 ? 'text-rose-400 font-semibold' : 'text-amber-300'}>
                      {hud.timerSec.toFixed(1)}s
                    </span>
                  </>
                )}
                {typeof hud.livesLeft === 'number' && (
                  <span className="inline-flex items-center gap-0.5 ms-1">
                    {Array.from({ length: hud.maxLives ?? 3 }).map((_, i) => (
                      <Heart
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < (hud.livesLeft ?? 0)
                            ? 'fill-rose-400 text-rose-400'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </span>
                )}
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-2 shrink-0">
              <button
                onClick={() => updateSettings({ sfxEnabled: !progress.settings.sfxEnabled })}
                aria-label={t.sfxLabel}
                className="mt-surface hover:bg-white/10 p-2.5 rounded-xl text-slate-200 transition-colors cursor-pointer min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
              >
                {progress.settings.sfxEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
              </button>
              <button
                onClick={() => {
                  soundEngine.click();
                  setScreen('pause');
                }}
                aria-label={t.pause}
                className="mt-surface hover:bg-white/10 p-2.5 rounded-xl text-slate-200 transition-colors cursor-pointer min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center-top optional active hint toast banner (only when user taps Hint) */}
          {activeHintBanner && screen === 'play' && (
            <div className="pointer-events-auto mx-auto mb-auto mt-3 max-w-lg w-full px-4 py-3 rounded-xl mt-surface-elevated border-amber-400/35 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm text-amber-100 leading-relaxed">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{activeHintBanner}</span>
              </div>
              <button
                onClick={() => setActiveHintBanner(null)}
                className="text-xs text-slate-400 hover:text-white shrink-0 cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          )}

          {/* Collapsible Bottom Control Dock */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={() => setHudCollapsed((c) => !c)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg mt-surface text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {hudCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{hudCollapsed ? t.showHud : t.hideHud}</span>
            </button>

            {!hudCollapsed && (
              <div className="pointer-events-auto w-full max-w-2xl rounded-2xl mt-surface px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-white truncate">{statusText}</div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-200 rounded-full"
                      style={{ width: `${Math.round(hud.progressRatio * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleRequestHint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{t.hint}</span>
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.click();
                      setResetCamTrigger((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                    title={t.resetCamera}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.resetCamera}</span>
                  </button>
                  <button
                    onClick={() => startLevel(activePuzzleId)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                    title={t.restart}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      handleShareChallenge(
                        activePuzzleId,
                        progress.levels[activePuzzleId]?.bestTimeSec ?? getLevelById(activePuzzleId).parTimeSec,
                        progress.levels[activePuzzleId]?.stars || 2
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                    title={t.shareChallenge}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PAUSE */}
      {screen === 'pause' && (
        <PauseOverlay
          t={t}
          onResume={() => {
            soundEngine.click();
            setScreen('play');
          }}
          onRestart={() => startLevel(activePuzzleId)}
          onSettings={() => {
            soundEngine.click();
            setReturnScreen('pause');
            setScreen('settings');
          }}
          onMenu={() => {
            soundEngine.click();
            setScreen('menu');
          }}
        />
      )}

      {/* VICTORY */}
      {screen === 'victory' && lastResult && (
        <VictoryOverlay
          t={t}
          result={lastResult}
          hasNext={Boolean(nextCampaignRoomId)}
          onNext={() => nextCampaignRoomId && startLevel(nextCampaignRoomId)}
          onReplay={() => startLevel(activePuzzleId)}
          onShare={() =>
            handleShareChallenge(lastResult.levelId, lastResult.timeSec, lastResult.stars)
          }
          onMenu={() => {
            soundEngine.click();
            setScreen('menu');
          }}
        />
      )}

      {/* FAILURE */}
      {screen === 'failure' && (
        <FailureOverlay
          t={t}
          reasonKey={failureReason}
          onRetry={() => startLevel(activePuzzleId)}
          onMenu={() => {
            soundEngine.click();
            setScreen('menu');
          }}
        />
      )}

      {/* Toast Notification (never window.alert) */}
      {toast && (
        <div className="pointer-events-none fixed top-5 inset-x-0 z-50 flex justify-center px-4">
          <div className="px-4 py-2.5 rounded-xl mt-surface-elevated text-xs sm:text-sm text-white shadow-xl border-blue-400/35">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
