import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, Settings2 } from 'lucide-react';
import {
  CountdownPlayer,
  GameState,
  HighLowPlayer,
  Player,
  isCountdownGameState,
  isHighLowGameState,
} from '../../../shared/types/game';
import { soundManager } from '../../../utils/audio/soundManager';
import PlayerList from '../../player/components/PlayerList';
import ScoreEntryPanel from '../../player/components/ScoreEntryPanel';
import PlayerHistoryModal from '../../history/components/PlayerHistoryModal';
import AllPlayersHistoryModal from '../../history/components/AllPlayersHistoryModal';
import HighLowChallenge from './HighLowChallenge';
import WinnerAnnouncement from './WinnerAnnouncement';

interface GameBoardProps {
  gameState: GameState;
  currentPlayer: Player | null;
  canUndo: boolean;
  showAllHistory: boolean;
  onCloseAllHistory: () => void;
  onOpenAllHistory: () => void;
  onSubmitScore: (playerId: string, score: number) => void;
  onSetChallenge: (direction: 'higher' | 'lower', targetScore: number) => void;
  onSubmitHighLowScore: (playerId: string, score: number) => void;
  onUndoLastMove: () => void;
  onResetGame: () => void;
  onNewGame: () => void;
}

const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  currentPlayer,
  canUndo,
  showAllHistory,
  onCloseAllHistory,
  onOpenAllHistory,
  onSubmitScore,
  onSetChallenge,
  onSubmitHighLowScore,
  onUndoLastMove,
  onResetGame,
  onNewGame,
}) => {
  const { t } = useTranslation();
  const [historyPlayer, setHistoryPlayer] = useState<Player | null>(null);
  const [showBustBanner, setShowBustBanner] = useState(false);
  const previousHighLowPlayersRef = useRef<HighLowPlayer[]>([]);

  const historyVersion = useMemo(
    () => gameState.players.reduce((sum, p) => sum + p.scoreHistory.length, 0),
    [gameState.players]
  );

  // Bust banner & sound (Countdown)
  useEffect(() => {
    if (!isCountdownGameState(gameState) || !gameState.lastThrowWasBust) {
      setShowBustBanner(false);
      return;
    }

    setShowBustBanner(true);
    soundManager.playSound('bust');
    const timer = setTimeout(() => setShowBustBanner(false), 2000);
    return () => clearTimeout(timer);
  }, [gameState, historyVersion]);

  // High-Low life lost / elimination sounds
  useEffect(() => {
    if (!isHighLowGameState(gameState)) {
      previousHighLowPlayersRef.current = [];
      return;
    }

    const previousPlayers = previousHighLowPlayersRef.current;
    if (!gameState.gameFinished) {
      gameState.players.forEach((player, index) => {
        const prev = previousPlayers[index];
        if (!prev) return;
        if (player.lives < prev.lives && player.lives > 0) {
          soundManager.playSound('lifeLost');
        } else if (player.lives === 0 && prev.lives > 0) {
          soundManager.playSound('elimination');
        }
      });
    }
    previousHighLowPlayersRef.current = gameState.players;
  }, [gameState]);

  const lastHighLowScore = useMemo<number | undefined>(() => {
    if (!isHighLowGameState(gameState)) return undefined;
    let latestScore: number | undefined;
    let latestTime = 0;

    for (const player of gameState.players) {
      const lastEntry = player.scoreHistory[player.scoreHistory.length - 1];
      if (!lastEntry) continue;
      const time = new Date(lastEntry.timestamp).getTime();
      if (time >= latestTime) {
        latestTime = time;
        latestScore = lastEntry.score;
      }
    }
    return latestScore;
  }, [gameState]);

  const handleScoreSubmit = useCallback(
    (score: number) => {
      if (!currentPlayer) return;
      if (isHighLowGameState(gameState)) {
        onSubmitHighLowScore(currentPlayer.id, score);
      } else {
        onSubmitScore(currentPlayer.id, score);
      }
    },
    [currentPlayer, gameState, onSubmitHighLowScore, onSubmitScore]
  );

  const handleBustSubmit = useCallback(() => {
    if (!currentPlayer || !isCountdownGameState(gameState)) return;
    const countdownPlayer = currentPlayer as CountdownPlayer;
    onSubmitScore(countdownPlayer.id, countdownPlayer.score + 1);
  }, [currentPlayer, gameState, onSubmitScore]);

  if (gameState.gameFinished && gameState.winner) {
    return (
      <>
        <WinnerAnnouncement
          winner={gameState.winner}
          gameState={gameState}
          onHistoryClick={setHistoryPlayer}
          onShowAllHistory={onOpenAllHistory}
          onResetGame={onResetGame}
          onNewGame={onNewGame}
        />
        <PlayerHistoryModal
          player={historyPlayer}
          gameState={gameState}
          isOpen={historyPlayer !== null}
          onClose={() => setHistoryPlayer(null)}
        />
        <AllPlayersHistoryModal
          gameState={gameState}
          isOpen={showAllHistory}
          onClose={onCloseAllHistory}
          onUndoLastMove={onUndoLastMove}
          canUndo={canUndo}
        />
      </>
    );
  }

  const isHighLow = isHighLowGameState(gameState);
  const needsChallenge = isHighLow && !gameState.highLowChallenge;

  return (
    <>
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-3 px-3 py-3 sm:px-4 sm:py-4 lg:grid lg:grid-cols-[1fr_minmax(380px,440px)] lg:items-start lg:gap-5">
        {/* Left / Top: Scoreboard */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto lg:max-h-[calc(100dvh-5.5rem)] lg:pr-1">
          {showBustBanner && (
            <div
              role="alert"
              data-testid="bust-banner"
              className="animate-shake rounded-2xl border border-rose-500/50 bg-rose-500/15 px-4 py-3 text-center text-base font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300"
            >
              {t('game.messages.bust')}
            </div>
          )}

          <PlayerList
            gameState={gameState}
            currentPlayer={currentPlayer}
            onHistoryClick={setHistoryPlayer}
          />

          {/* Compact mobile reset/setup controls */}
          <div className="flex items-center justify-center gap-2 pt-1 pb-2 sm:hidden">
            <button
              type="button"
              onClick={onResetGame}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('game.actions.resetGame')}</span>
            </button>
            <button
              type="button"
              onClick={onNewGame}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{t('game.actions.backToSetup')}</span>
            </button>
          </div>
        </div>

        {/* Right / Bottom: Challenge & Hybrid Score Entry */}
        <div className="shrink-0 space-y-3 pb-[env(safe-area-inset-bottom)]">
          {isHighLow && (
            <HighLowChallenge
              currentChallenge={gameState.highLowChallenge}
              currentPlayerName={currentPlayer?.name ?? ''}
              lastScore={lastHighLowScore}
              onSetChallenge={onSetChallenge}
            />
          )}

          {currentPlayer && !needsChallenge && (
            <ScoreEntryPanel
              currentPlayer={currentPlayer}
              showBustButton={isCountdownGameState(gameState)}
              resetTrigger={`${currentPlayer.id}-${historyVersion}`}
              onSubmitScore={handleScoreSubmit}
              onSubmitBust={isCountdownGameState(gameState) ? handleBustSubmit : undefined}
            />
          )}
        </div>
      </div>

      <PlayerHistoryModal
        player={historyPlayer}
        gameState={gameState}
        isOpen={historyPlayer !== null}
        onClose={() => setHistoryPlayer(null)}
      />

      <AllPlayersHistoryModal
        gameState={gameState}
        isOpen={showAllHistory}
        onClose={onCloseAllHistory}
        onUndoLastMove={onUndoLastMove}
        canUndo={canUndo}
      />
    </>
  );
};

export default GameBoard;
