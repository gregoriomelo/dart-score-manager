import { clearGameState, loadGameState, saveGameState } from '../localStorage';
import { createGameState, updatePlayerScore } from '../../../features/game/utils/gameLogic/core';
import { processHighLowTurn, setHighLowChallenge } from '../../../features/game/utils/gameLogic/highLow';
import { isHighLowGameState, isRoundsGameState } from '../../types/game';

describe('localStorage persistence (Zod)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips a countdown game state with Date timestamps', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'countdown');
    state = updatePlayerScore(state, state.players[0].id, 100);

    saveGameState(state);
    const loaded = loadGameState();

    expect(loaded).not.toBeNull();
    expect(loaded?.gameMode).toBe('countdown');
    expect(loaded?.players[0].scoreHistory[0].score).toBe(100);
    expect(loaded?.players[0].scoreHistory[0].timestamp).toBeInstanceOf(Date);
    expect(loaded?.currentPlayerIndex).toBe(1);
  });

  it('preserves high-low challenge metadata and lives fields', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 4);
    const aliceId = state.players[0].id;
    state = setHighLowChallenge(state, aliceId, 'higher', 40);
    state = processHighLowTurn(state, aliceId, 20); // fail, loses life
    state = setHighLowChallenge(state, state.players[1].id, 'lower', 20);

    saveGameState(state);
    const loaded = loadGameState();

    expect(loaded).not.toBeNull();
    expect(loaded && isHighLowGameState(loaded)).toBe(true);
    if (loaded && isHighLowGameState(loaded)) {
      expect(loaded.startingLives).toBe(4);
      expect(loaded.players[0].lives).toBe(3);
      expect(loaded.players[0].scoreHistory[0].challengeDirection).toBe('higher');
      expect(loaded.players[0].scoreHistory[0].challengeTarget).toBe(40);
      expect(loaded.players[0].scoreHistory[0].passedChallenge).toBe(false);
      expect(loaded.players[0].scoreHistory[0].livesBefore).toBe(4);
      expect(loaded.players[0].scoreHistory[0].livesAfter).toBe(3);
      expect(loaded.highLowChallenge).toEqual({
        playerId: state.players[1].id,
        direction: 'lower',
        targetScore: 20,
      });
    }
  });

  it('preserves rounds mode currentRound and entry roundNumber', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 3);
    state = updatePlayerScore(state, state.players[0].id, 60);
    state = updatePlayerScore(state, state.players[1].id, 80); // advances to round 2

    saveGameState(state);
    const loaded = loadGameState();

    expect(loaded).not.toBeNull();
    expect(loaded && isRoundsGameState(loaded)).toBe(true);
    if (loaded && isRoundsGameState(loaded)) {
      expect(loaded.currentRound).toBe(2);
      expect(loaded.totalRounds).toBe(3);
      expect(loaded.players[0].scoreHistory[0].roundNumber).toBe(1);
      expect(loaded.players[1].scoreHistory[0].roundNumber).toBe(1);
    }
  });

  it('clears corrupted JSON or schema-mismatched data and returns null', () => {
    localStorage.setItem('dart-score-manager-state-v2', '{not-valid-json');
    expect(loadGameState()).toBeNull();
    expect(localStorage.getItem('dart-score-manager-state-v2')).toBeNull();

    localStorage.setItem('dart-score-manager-state-v2', JSON.stringify({ gameMode: 'unknown', players: [] }));
    expect(loadGameState()).toBeNull();
    expect(localStorage.getItem('dart-score-manager-state-v2')).toBeNull();
  });

  it('clears both v2 and legacy storage keys on clearGameState', () => {
    localStorage.setItem('dart-score-manager-state-v2', '{}');
    localStorage.setItem('dart-score-manager-game-state', '{}');
    clearGameState();
    expect(localStorage.getItem('dart-score-manager-state-v2')).toBeNull();
    expect(localStorage.getItem('dart-score-manager-game-state')).toBeNull();
  });
});
