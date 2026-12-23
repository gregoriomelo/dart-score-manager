import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { History, RotateCcw, Settings2, Trophy } from 'lucide-react';
import { GameState, Player } from '../../../shared/types/game';
import { soundManager } from '../../../utils/audio/soundManager';
import PlayerList from '../../player/components/PlayerList';

interface WinnerAnnouncementProps {
  winner: Player;
  gameState: GameState;
  onHistoryClick: (player: Player) => void;
  onShowAllHistory: () => void;
  onResetGame: () => void;
  onNewGame: () => void;
}

const WinnerAnnouncement: React.FC<WinnerAnnouncementProps> = React.memo(
  ({ winner, gameState, onHistoryClick, onShowAllHistory, onResetGame, onNewGame }) => {
    const { t } = useTranslation();

    useEffect(() => {
      soundManager.playSound('celebration');
    }, []);

    return (
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 py-6 sm:py-8">
        <div
          data-testid="winner-announcement"
          className="flex flex-col items-center rounded-3xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center"
        >
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25">
            <Trophy className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t('game.messages.winnerTitle', { name: winner.name })}
          </h1>
          <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            {t('game.messages.winnerSubtitle')}
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('game.messages.finalScores')}
          </h2>
          <PlayerList
            gameState={gameState}
            currentPlayer={null}
            onHistoryClick={onHistoryClick}
            showWinner={true}
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onShowAllHistory}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-700 transition hover:bg-slate-100 active:scale-[0.99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <History className="h-4 w-4" />
            <span>{t('game.actions.allHistory')}</span>
          </button>
          <button
            type="button"
            onClick={onResetGame}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-amber-500 text-sm font-bold text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t('game.actions.playAgain')}</span>
          </button>
          <button
            type="button"
            onClick={onNewGame}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-700 transition hover:bg-slate-100 active:scale-[0.99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Settings2 className="h-4 w-4" />
            <span>{t('game.actions.backToSetup')}</span>
          </button>
        </div>
      </div>
    );
  }
);

WinnerAnnouncement.displayName = 'WinnerAnnouncement';

export default WinnerAnnouncement;
