import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  History,
  Moon,
  RotateCcw,
  Settings2,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Theme } from '../hooks/useTheme';
import { GameState, isCountdownGameState, isHighLowGameState, isRoundsGameState } from '../shared/types/game';

interface TopBarProps {
  gameState: GameState;
  isPlaying: boolean;
  canUndo: boolean;
  soundEnabled: boolean;
  theme: Theme;
  onUndo: () => void;
  onOpenHistory: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onResetGame: () => void;
  onBackToSetup: () => void;
}

const iconButtonClass =
  'inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

export const TopBar: React.FC<TopBarProps> = ({
  gameState,
  isPlaying,
  canUndo,
  soundEnabled,
  theme,
  onUndo,
  onOpenHistory,
  onToggleSound,
  onToggleTheme,
  onToggleLanguage,
  onResetGame,
  onBackToSetup,
}) => {
  const { t, i18n } = useTranslation();
  const isPt = i18n.language.toLowerCase().startsWith('pt');

  const modeBadge = (() => {
    if (!isPlaying) return null;
    if (isCountdownGameState(gameState)) {
      return t('game.display.countdownBadge', { score: gameState.startingScore });
    }
    if (isHighLowGameState(gameState)) {
      return t('game.display.highLowBadge');
    }
    if (isRoundsGameState(gameState)) {
      const displayRound = Math.min(gameState.currentRound, gameState.totalRounds);
      return t('game.display.roundsBadge', {
        currentRound: displayRound,
        totalRounds: gameState.totalRounds,
      });
    }
    return null;
  })();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090d16]/90 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <span aria-hidden="true" className="text-lg leading-none">🎯</span>
          </div>
          {isPlaying ? (
            <div className="flex min-w-0 items-center gap-2">
              <span
                data-testid="mode-badge"
                className="truncate rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-amber-300"
              >
                {modeBadge}
              </span>
              <button
                type="button"
                onClick={onBackToSetup}
                aria-label={t('game.actions.backToSetup')}
                title={t('game.actions.backToSetup')}
                className="hidden h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <Settings2 className="h-4 w-4" />
                <span>{t('topbar.newGame')}</span>
              </button>
              <button
                type="button"
                onClick={onResetGame}
                aria-label={t('game.actions.resetGame')}
                title={t('game.actions.resetGame')}
                className="hidden h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 md:inline-flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t('topbar.reset')}</span>
              </button>
            </div>
          ) : (
            <span className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-white">
              {t('app.title')}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isPlaying && (
            <>
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                aria-label={t('topbar.undo')}
                title={t('topbar.undo')}
                className={iconButtonClass}
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenHistory}
                aria-label={t('topbar.history')}
                title={t('topbar.history')}
                className={iconButtonClass}
              >
                <History className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t('topbar.soundOn') : t('topbar.soundOff')}
            title={soundEnabled ? t('topbar.soundOn') : t('topbar.soundOff')}
            aria-pressed={soundEnabled}
            className={iconButtonClass}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t('topbar.themeLight') : t('topbar.themeDark')}
            title={theme === 'dark' ? t('topbar.themeLight') : t('topbar.themeDark')}
            className={iconButtonClass}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t('topbar.language')}
            title={t('topbar.language')}
            className={`${iconButtonClass} text-xs font-bold tracking-wider`}
          >
            {isPt ? 'PT' : 'EN'}
          </button>
        </div>
      </div>
    </header>
  );
};
