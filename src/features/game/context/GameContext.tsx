import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import {
  CountdownGameState,
  GameMode,
  GameState,
  Player,
  isCountdownGameState,
  isHighLowGameState,
  isRoundsGameState,
} from '../../../shared/types/game';
import { createGameState, getCurrentPlayer, resetGame, startGame, undoLastScore, updatePlayerScore } from '../utils/gameLogic/core';
import { processHighLowTurn, setHighLowChallenge } from '../utils/gameLogic/highLow';
import { clearGameState, loadGameState, saveGameState } from '../../../shared/utils/localStorage';

const EMPTY_GAME_STATE: CountdownGameState = {
  players: [],
  currentPlayerIndex: 0,
  gameFinished: false,
  winner: null,
  lastThrowWasBust: false,
  gameMode: 'countdown',
  startingScore: 501,
};

type GameAction =
  | {
      type: 'START_GAME';
      payload: {
        playerNames: string[];
        gameMode: GameMode;
        startingScore: number;
        startingLives: number;
        totalRounds?: number;
      };
    }
  | {
      type: 'SUBMIT_SCORE';
      payload: { playerId: string; score: number };
    }
  | {
      type: 'SET_HIGH_LOW_CHALLENGE';
      payload: { direction: 'higher' | 'lower'; targetScore: number; challengerId?: string };
    }
  | {
      type: 'SUBMIT_HIGH_LOW_SCORE';
      payload: { playerId: string; score: number };
    }
  | { type: 'UNDO' }
  | { type: 'RESET_GAME' }
  | { type: 'NEW_GAME' };

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'START_GAME': {
      const { playerNames, gameMode, startingScore, startingLives, totalRounds } = action.payload;
      return startGame(createGameState(playerNames, startingScore, gameMode, startingLives, totalRounds));
    }
    case 'SUBMIT_SCORE': {
      try {
        return updatePlayerScore(state, action.payload.playerId, action.payload.score);
      } catch (error) {
        console.error('Error submitting score:', error);
        return state;
      }
    }
    case 'SET_HIGH_LOW_CHALLENGE': {
      const playerId = action.payload.challengerId ?? state.players[state.currentPlayerIndex]?.id;
      if (!playerId) return state;
      try {
        return setHighLowChallenge(state, playerId, action.payload.direction, action.payload.targetScore);
      } catch (error) {
        console.error('Error setting High-Low challenge:', error);
        return state;
      }
    }
    case 'SUBMIT_HIGH_LOW_SCORE': {
      try {
        return processHighLowTurn(state, action.payload.playerId, action.payload.score);
      } catch (error) {
        console.error('Error processing High-Low turn:', error);
        return state;
      }
    }
    case 'UNDO': {
      try {
        return undoLastScore(state);
      } catch (error) {
        console.error('Error undoing last move:', error);
        return state;
      }
    }
    case 'RESET_GAME': {
      if (isCountdownGameState(state)) {
        return resetGame(state, undefined, state.startingScore);
      }
      if (isHighLowGameState(state)) {
        return resetGame(state, state.startingLives, undefined);
      }
      if (isRoundsGameState(state)) {
        return resetGame(state, undefined, undefined, state.totalRounds);
      }
      return state;
    }
    case 'NEW_GAME':
      return EMPTY_GAME_STATE;
    default:
      return state;
  }
};

const initGameState = (): GameState => {
  return loadGameState() ?? EMPTY_GAME_STATE;
};

interface GameContextValue {
  gameState: GameState;
  currentPlayer: Player | null;
  canUndo: boolean;
  startNewGame: (
    playerNames: string[],
    gameMode: GameMode,
    startingScore: number,
    startingLives: number,
    totalRounds?: number
  ) => void;
  submitScore: (playerId: string, score: number) => void;
  setChallenge: (direction: 'higher' | 'lower', targetScore: number, challengerId?: string) => void;
  submitHighLowScore: (playerId: string, score: number) => void;
  undoLastMove: () => void;
  resetCurrentGame: () => void;
  newGame: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gameState, dispatch] = useReducer(gameReducer, undefined, initGameState);

  useEffect(() => {
    if (gameState.players.length > 0) {
      saveGameState(gameState);
    } else {
      clearGameState();
    }
  }, [gameState]);

  const startNewGame = useCallback(
    (
      playerNames: string[],
      gameMode: GameMode,
      startingScore: number,
      startingLives: number,
      totalRounds?: number
    ) => {
      dispatch({
        type: 'START_GAME',
        payload: { playerNames, gameMode, startingScore, startingLives, totalRounds },
      });
    },
    []
  );

  const submitScore = useCallback((playerId: string, score: number) => {
    dispatch({ type: 'SUBMIT_SCORE', payload: { playerId, score } });
  }, []);

  const setChallenge = useCallback(
    (direction: 'higher' | 'lower', targetScore: number, challengerId?: string) => {
      dispatch({ type: 'SET_HIGH_LOW_CHALLENGE', payload: { direction, targetScore, challengerId } });
    },
    []
  );

  const submitHighLowScore = useCallback((playerId: string, score: number) => {
    dispatch({ type: 'SUBMIT_HIGH_LOW_SCORE', payload: { playerId, score } });
  }, []);

  const undoLastMove = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const resetCurrentGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' });
  }, []);

  const newGame = useCallback(() => {
    dispatch({ type: 'NEW_GAME' });
  }, []);

  const currentPlayer = useMemo(() => getCurrentPlayer(gameState), [gameState]);
  const canUndo = useMemo(
    () => gameState.players.some((player) => player.scoreHistory.length > 0),
    [gameState.players]
  );

  const value = useMemo<GameContextValue>(
    () => ({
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
    }),
    [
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
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = (): GameContextValue => {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
};
