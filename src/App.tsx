import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { WifiOff } from 'lucide-react';
import { GameProvider, useGame } from './features/game/context/GameContext';
import { useTheme } from './hooks/useTheme';
import { useWakeLock } from './hooks/useWakeLock';
import { soundManager } from './utils/audio/soundManager';
import { TopBar } from './components/TopBar';
import { ConfirmDialog } from './components/ConfirmDialog';
import PlayerSetup from './features/player/components/PlayerSetup';
import GameBoard from './features/game/components/GameBoard';
import './i18n';

const AppContent: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const {
    gameState,
    currentPlayer,
    canUndo,
    startNewGame,
    submitScore,
    setChallenge,
    submitHighLowScore,
    undoLastMove,
    resetCurrentGame,
    newGame,
  } = useGame();

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundManager.isEnabled());
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const isPlaying = gameState.players.length > 0;
  useWakeLock(isPlaying && !gameState.gameFinished);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || !canUndo) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undoLastMove();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, canUndo, undoLastMove]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundManager.setEnabled(next);
      return next;
    });
  }, []);

  const handleToggleLanguage = useCallback(() => {
    const isPt = i18n.language.toLowerCase().startsWith('pt');
    void i18n.changeLanguage(isPt ? 'en' : 'pt-BR');
  }, [i18n]);

  const handleRequestNewSetup = useCallback(() => {
    if (isPlaying && !gameState.gameFinished) {
      setShowLeaveConfirm(true);
      return;
    }
    setShowAllHistory(false);
    newGame();
  }, [isPlaying, gameState.gameFinished, newGame]);

  const handleConfirmLeave = useCallback(() => {
    setShowLeaveConfirm(false);
    setShowAllHistory(false);
    newGame();
  }, [newGame]);

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-amber-500 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950"
      >
        {t('app.skipToMainContent')}
      </a>

      <TopBar
        gameState={gameState}
        isPlaying={isPlaying}
        canUndo={canUndo}
        soundEnabled={soundEnabled}
        theme={theme}
        onUndo={undoLastMove}
        onOpenHistory={() => setShowAllHistory(true)}
        onToggleSound={handleToggleSound}
        onToggleTheme={toggleTheme}
        onToggleLanguage={handleToggleLanguage}
        onResetGame={resetCurrentGame}
        onBackToSetup={handleRequestNewSetup}
      />

      {!isOnline && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 border-b border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300"
        >
          <WifiOff className="h-3.5 w-3.5" />
          <span>{t('app.offlineMessage')}</span>
        </div>
      )}

      <main
        id="main-content"
        className={`flex-1 ${isPlaying && !gameState.gameFinished ? 'min-h-0 overflow-hidden' : 'overflow-y-auto'}`}
      >
        {!isPlaying ? (
          <PlayerSetup onStartGame={startNewGame} />
        ) : (
          <GameBoard
            gameState={gameState}
            currentPlayer={currentPlayer}
            canUndo={canUndo}
            showAllHistory={showAllHistory}
            onCloseAllHistory={() => setShowAllHistory(false)}
            onOpenAllHistory={() => setShowAllHistory(true)}
            onSubmitScore={submitScore}
            onSetChallenge={setChallenge}
            onSubmitHighLowScore={submitHighLowScore}
            onUndoLastMove={undoLastMove}
            onResetGame={resetCurrentGame}
            onNewGame={handleRequestNewSetup}
          />
        )}
      </main>

      <ConfirmDialog
        isOpen={showLeaveConfirm}
        title={t('game.leaveConfirm.title')}
        message={t('game.leaveConfirm.message')}
        cancelLabel={t('game.leaveConfirm.cancel')}
        confirmLabel={t('game.leaveConfirm.confirm')}
        onCancel={() => setShowLeaveConfirm(false)}
        onConfirm={handleConfirmLeave}
      />
    </div>
  );
};

const App: React.FC = () => (
  <GameProvider>
    <AppContent />
  </GameProvider>
);

export default App;
