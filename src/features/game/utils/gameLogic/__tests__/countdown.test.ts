import { createGameState, undoLastScore, updatePlayerScore } from '../core';
import { CountdownGameState } from '../../../../../shared/types/game';

describe('gameLogic/countdown', () => {
  describe('updatePlayerScore', () => {
    it('should update player score correctly', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501);
      const playerId = gameState.players[0].id;

      const updatedState = updatePlayerScore(gameState, playerId, 100);

      expect(updatedState.players[0].score).toBe(401);
      expect(updatedState.currentPlayerIndex).toBe(1);
    });

    it('should mark player as winner when score reaches 0 and keep turn on winner', () => {
      const gameState = createGameState(['Alice', 'Bob'], 100);
      const playerId = gameState.players[0].id;

      const updatedState = updatePlayerScore(gameState, playerId, 100);

      expect(updatedState.players[0].score).toBe(0);
      expect(updatedState.players[0].isWinner).toBe(true);
      expect(updatedState.gameFinished).toBe(true);
      expect(updatedState.winner).toBe(updatedState.players[0]);
      expect(updatedState.currentPlayerIndex).toBe(0);
    });

    it('should handle bust by reverting to turn start score and advancing to next player', () => {
      const gameState = createGameState(['Alice', 'Bob'], 50) as CountdownGameState;
      const playerId = gameState.players[0].id;

      const updatedState = updatePlayerScore(gameState, playerId, 51) as CountdownGameState;

      expect(updatedState.players[0].score).toBe(50);
      expect(updatedState.players[1].turnStartScore).toBe(50);
      expect(updatedState.currentPlayerIndex).toBe(1);
      expect(updatedState.lastThrowWasBust).toBe(true);
    });

    it('should handle bust when score would be 1 and advance to next player', () => {
      const gameState = createGameState(['Alice', 'Bob'], 50);
      const playerId = gameState.players[0].id;

      const updatedState = updatePlayerScore(gameState, playerId, 49);

      expect(updatedState.players[0].score).toBe(50);
      expect(updatedState.currentPlayerIndex).toBe(1);
      expect(updatedState.lastThrowWasBust).toBe(true);
    });

    it('should wrap around to player 0 when the last player busts', () => {
      let state = createGameState(['Alice', 'Bob'], 50) as CountdownGameState;
      state = updatePlayerScore(state, state.players[0].id, 10) as CountdownGameState; // Alice 40, Bob's turn
      state = updatePlayerScore(state, state.players[1].id, 60) as CountdownGameState; // Bob busts

      expect(state.players[1].score).toBe(50);
      expect(state.currentPlayerIndex).toBe(0);
      expect(state.players[0].turnStartScore).toBe(40);
      expect(state.lastThrowWasBust).toBe(true);
    });

    it('should handle consecutive busts by multiple players', () => {
      let state = createGameState(['Alice', 'Bob', 'Charlie'], 40) as CountdownGameState;
      state = updatePlayerScore(state, state.players[0].id, 39) as CountdownGameState; // leaves 1 -> bust
      expect(state.currentPlayerIndex).toBe(1);
      expect(state.lastThrowWasBust).toBe(true);

      state = updatePlayerScore(state, state.players[1].id, 50) as CountdownGameState; // exceeds -> bust
      expect(state.currentPlayerIndex).toBe(2);
      expect(state.lastThrowWasBust).toBe(true);
      expect(state.players[0].score).toBe(40);
      expect(state.players[1].score).toBe(40);
    });

    it('should undo right after a bust and return turn to busted player', () => {
      let state = createGameState(['Alice', 'Bob'], 50) as CountdownGameState;
      state = updatePlayerScore(state, state.players[0].id, 60) as CountdownGameState;
      expect(state.currentPlayerIndex).toBe(1);
      expect(state.lastThrowWasBust).toBe(true);

      state = undoLastScore(state) as CountdownGameState;
      expect(state.currentPlayerIndex).toBe(0);
      expect(state.players[0].score).toBe(50);
      expect(state.players[0].scoreHistory).toHaveLength(0);
      expect(state.lastThrowWasBust).toBe(false);
    });

    it('should undo winning throw and reopen game', () => {
      let state = createGameState(['Alice', 'Bob'], 100) as CountdownGameState;
      state = updatePlayerScore(state, state.players[0].id, 100) as CountdownGameState;
      expect(state.gameFinished).toBe(true);

      state = undoLastScore(state) as CountdownGameState;
      expect(state.gameFinished).toBe(false);
      expect(state.winner).toBeNull();
      expect(state.players[0].isWinner).toBe(false);
      expect(state.players[0].score).toBe(100);
      expect(state.currentPlayerIndex).toBe(0);
    });

    it('should ignore score submissions after the game is finished', () => {
      let state = createGameState(['Alice', 'Bob'], 50) as CountdownGameState;
      state = updatePlayerScore(state, state.players[0].id, 50) as CountdownGameState;

      const after = updatePlayerScore(state, state.players[1].id, 20);
      expect(after).toBe(state);
    });

    it('should throw error for non-existent player', () => {
      const gameState = createGameState(['Alice', 'Bob']);

      expect(() => {
        updatePlayerScore(gameState, 'invalid-id', 100);
      }).toThrow('Player not found');
    });

    it('should throw error for invalid scores (negative, >180, NaN, float)', () => {
      const gameState = createGameState(['Alice', 'Bob'], 50);
      const playerId = gameState.players[0].id;

      expect(() => updatePlayerScore(gameState, playerId, -10)).toThrow('Invalid score');
      expect(() => updatePlayerScore(gameState, playerId, 181)).toThrow('Invalid score');
      expect(() => updatePlayerScore(gameState, playerId, Number.NaN)).toThrow('Invalid score');
      expect(() => updatePlayerScore(gameState, playerId, 20.5)).toThrow('Invalid score');
    });

    it('should record score history', () => {
      const gameState = createGameState(['Alice', 'Bob'], 501);
      const playerId = gameState.players[0].id;

      const updatedState = updatePlayerScore(gameState, playerId, 100);

      expect(updatedState.players[0].scoreHistory).toHaveLength(1);
      expect(updatedState.players[0].scoreHistory[0].score).toBe(100);
      expect(updatedState.players[0].scoreHistory[0].previousScore).toBe(501);
    });
  });
});
