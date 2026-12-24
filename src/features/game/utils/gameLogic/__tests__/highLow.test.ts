import {
  setHighLowChallenge,
  processHighLowTurn,
  isHighLowGameMode
} from '../highLow';
import { createGameState, resetGame, undoLastScore } from '../core';
import { HighLowGameState } from '../../../../../shared/types/game';

describe('gameLogic/highLow', () => {
  describe('setHighLowChallenge', () => {
    it('should set challenge for current player', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501, 'high-low');
      const playerId = gameState.players[0].id;

      const updatedState = setHighLowChallenge(gameState, playerId, 'higher', 40) as HighLowGameState;

      expect(updatedState.highLowChallenge).toEqual({
        playerId,
        direction: 'higher',
        targetScore: 40
      });
    });

    it('should ignore setting a challenge after game is finished', () => {
      let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 1) as HighLowGameState;
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;
      state = processHighLowTurn(state, state.players[0].id, 20) as HighLowGameState;
      expect(state.gameFinished).toBe(true);

      const after = setHighLowChallenge(state, state.players[1].id, 'lower', 20);
      expect(after).toBe(state);
    });

    it('should throw error if not in high-low mode', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501, 'countdown');
      const playerId = gameState.players[0].id;

      expect(() => {
        setHighLowChallenge(gameState, playerId, 'higher', 40);
      }).toThrow('Can only set High-Low challenge in High-Low game mode');
    });
  });

  describe('processHighLowTurn', () => {
    it('should process successful higher challenge', () => {
      let gameState = createGameState(['Alice', 'Bob'], 501, 'high-low') as HighLowGameState;
      const playerId = gameState.players[0].id;
      gameState = setHighLowChallenge(gameState, playerId, 'higher', 40) as HighLowGameState;

      const updatedState = processHighLowTurn(gameState, playerId, 60) as HighLowGameState;

      expect(updatedState.players[0].score).toBe(60);
      expect(updatedState.currentPlayerIndex).toBe(1);
      expect(updatedState.highLowChallenge).toBeUndefined();
    });

    it('should process failed higher challenge', () => {
      let gameState = createGameState(['Alice', 'Bob'], 501, 'high-low') as HighLowGameState;
      const playerId = gameState.players[0].id;
      gameState = setHighLowChallenge(gameState, playerId, 'higher', 40) as HighLowGameState;

      const updatedState = processHighLowTurn(gameState, playerId, 30) as HighLowGameState;

      expect(updatedState.players[0].score).toBe(30);
      expect(updatedState.players[0].lives).toBe(4);
      expect(updatedState.currentPlayerIndex).toBe(1);
    });

    it('should treat an exact tie as a failed challenge for both higher and lower', () => {
      let higherState = createGameState(['Alice', 'Bob'], 501, 'high-low', 3) as HighLowGameState;
      higherState = setHighLowChallenge(higherState, higherState.players[0].id, 'higher', 40) as HighLowGameState;
      higherState = processHighLowTurn(higherState, higherState.players[0].id, 40) as HighLowGameState;
      expect(higherState.players[0].lives).toBe(2);

      let lowerState = createGameState(['Alice', 'Bob'], 501, 'high-low', 3) as HighLowGameState;
      lowerState = setHighLowChallenge(lowerState, lowerState.players[0].id, 'lower', 40) as HighLowGameState;
      lowerState = processHighLowTurn(lowerState, lowerState.players[0].id, 40) as HighLowGameState;
      expect(lowerState.players[0].lives).toBe(2);
    });

    it('should process successful lower challenge', () => {
      let gameState = createGameState(['Alice', 'Bob'], 501, 'high-low') as HighLowGameState;
      const playerId = gameState.players[0].id;
      gameState = setHighLowChallenge(gameState, playerId, 'lower', 40) as HighLowGameState;

      const updatedState = processHighLowTurn(gameState, playerId, 30) as HighLowGameState;

      expect(updatedState.players[0].score).toBe(30);
      expect(updatedState.currentPlayerIndex).toBe(1);
      expect(updatedState.highLowChallenge).toBeUndefined();
    });

    it('should skip eliminated players in a 3-player game until one winner remains', () => {
      let state = createGameState(['Alice', 'Bob', 'Charlie'], 501, 'high-low', 1) as HighLowGameState;
      // Alice eliminated -> Bob's turn
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;
      state = processHighLowTurn(state, state.players[0].id, 20) as HighLowGameState;
      expect(state.players[0].lives).toBe(0);
      expect(state.gameFinished).toBe(false);
      expect(state.currentPlayerIndex).toBe(1);

      // Bob succeeds -> Charlie's turn
      state = setHighLowChallenge(state, state.players[1].id, 'higher', 20) as HighLowGameState;
      state = processHighLowTurn(state, state.players[1].id, 60) as HighLowGameState;
      expect(state.currentPlayerIndex).toBe(2);

      // Charlie succeeds -> skips eliminated Alice directly to Bob!
      state = setHighLowChallenge(state, state.players[2].id, 'higher', 60) as HighLowGameState;
      state = processHighLowTurn(state, state.players[2].id, 100) as HighLowGameState;
      expect(state.currentPlayerIndex).toBe(1);
    });

    it('should eliminate player immutably and mark remaining player as winner', () => {
      let gameState = createGameState(['Alice', 'Bob'], 501, 'high-low', 1) as HighLowGameState;
      const playerId = gameState.players[0].id;
      gameState = setHighLowChallenge(gameState, playerId, 'higher', 40) as HighLowGameState;
      const beforeElimination = gameState;

      const updatedState = processHighLowTurn(gameState, playerId, 30) as HighLowGameState;

      expect(updatedState.players[0].lives).toBe(0);
      expect(updatedState.gameFinished).toBe(true);
      expect(updatedState.winner?.id).toBe(updatedState.players[1].id);
      expect(updatedState.players[1].isWinner).toBe(true);
      expect(beforeElimination.players[1].isWinner).toBe(false);
    });

    it('should undo winning elimination, restore life, and clear winner flags on all players', () => {
      let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 1) as HighLowGameState;
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;
      state = processHighLowTurn(state, state.players[0].id, 20) as HighLowGameState;
      expect(state.gameFinished).toBe(true);
      expect(state.players[1].isWinner).toBe(true);

      state = undoLastScore(state) as HighLowGameState;
      expect(state.gameFinished).toBe(false);
      expect(state.winner).toBeNull();
      expect(state.players[0].lives).toBe(1);
      expect(state.players[0].isWinner).toBe(false);
      expect(state.players[1].isWinner).toBe(false);
      expect(state.currentPlayerIndex).toBe(0);
    });

    it('should clear active highLowChallenge when undoing the previous turn', () => {
      let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 3) as HighLowGameState;
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;
      state = processHighLowTurn(state, state.players[0].id, 80) as HighLowGameState;
      // Bob sets a challenge before someone hits undo
      state = setHighLowChallenge(state, state.players[1].id, 'lower', 80) as HighLowGameState;
      expect(state.highLowChallenge).toBeDefined();

      state = undoLastScore(state) as HighLowGameState;
      expect(state.currentPlayerIndex).toBe(0);
      expect(state.highLowChallenge).toBeUndefined();
    });

    it('should preserve startingLives on resetGame without explicit argument', () => {
      let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 3) as HighLowGameState;
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;
      state = processHighLowTurn(state, state.players[0].id, 10) as HighLowGameState;

      const resetState = resetGame(state) as HighLowGameState;
      expect(resetState.players[0].lives).toBe(3);
      expect(resetState.players[1].lives).toBe(3);
      expect(resetState.highLowChallenge).toBeUndefined();
    });

    it('should ignore turn submissions after game is finished', () => {
      let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 1) as HighLowGameState;
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;
      state = processHighLowTurn(state, state.players[0].id, 10) as HighLowGameState;

      const after = processHighLowTurn(state, state.players[1].id, 80);
      expect(after).toBe(state);
    });

    it('should throw error for invalid scores', () => {
      let state = createGameState(['Alice', 'Bob'], 501, 'high-low') as HighLowGameState;
      state = setHighLowChallenge(state, state.players[0].id, 'higher', 40) as HighLowGameState;

      expect(() => processHighLowTurn(state, state.players[0].id, -1)).toThrow('Invalid score');
      expect(() => processHighLowTurn(state, state.players[0].id, 181)).toThrow('Invalid score');
      expect(() => processHighLowTurn(state, state.players[0].id, Number.NaN)).toThrow('Invalid score');
      expect(() => processHighLowTurn(state, state.players[0].id, 40.5)).toThrow('Invalid score');
    });

    it('should throw error if no challenge is set', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501, 'high-low');
      const playerId = gameState.players[0].id;

      expect(() => {
        processHighLowTurn(gameState, playerId, 50);
      }).toThrow('No challenge set for High-Low turn');
    });

    it('should throw error if wrong player attempts turn', () => {
      let gameState = createGameState(['Alice', 'Bob'], 501, 'high-low') as HighLowGameState;
      const aliceId = gameState.players[0].id;
      const bobId = gameState.players[1].id;
      gameState = setHighLowChallenge(gameState, aliceId, 'higher', 40) as HighLowGameState;

      expect(() => {
        processHighLowTurn(gameState, bobId, 50);
      }).toThrow('Wrong player attempting turn');
    });

    it('should throw error if not in high-low mode', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501, 'countdown');
      const playerId = gameState.players[0].id;

      expect(() => {
        processHighLowTurn(gameState, playerId, 50);
      }).toThrow('Can only process High-Low turn in High-Low game mode');
    });
  });

  describe('isHighLowGameMode', () => {
    it('should return true for high-low mode', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501, 'high-low');
      expect(isHighLowGameMode(gameState)).toBe(true);
    });

    it('should return false for countdown mode', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501, 'countdown');
      expect(isHighLowGameMode(gameState)).toBe(false);
    });
  });
});
