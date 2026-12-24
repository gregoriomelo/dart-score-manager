import {
  loadRecentPlayers,
  removeRecentPlayer,
  saveRecentPlayers,
} from '../recentPlayers';

describe('recentPlayers storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns empty array when nothing is stored', () => {
    expect(loadRecentPlayers()).toEqual([]);
  });

  it('saves names, deduplicates case-insensitively keeping newest casing, and orders newest first', () => {
    saveRecentPlayers(['Alice', 'Bob']);
    expect(loadRecentPlayers()).toEqual(['Alice', 'Bob']);

    saveRecentPlayers(['charlie', 'alice']);
    expect(loadRecentPlayers()).toEqual(['charlie', 'alice', 'Bob']);
  });

  it('caps recent players at 12 entries', () => {
    const names = Array.from({ length: 15 }, (_, i) => `Player${i + 1}`);
    const saved = saveRecentPlayers(names);
    expect(saved).toHaveLength(12);
    expect(saved[0]).toBe('Player1');
    expect(saved[11]).toBe('Player12');
  });

  it('removes a recent player case-insensitively', () => {
    saveRecentPlayers(['Alice', 'Bob', 'Charlie']);
    const remaining = removeRecentPlayer('bob');
    expect(remaining).toEqual(['Alice', 'Charlie']);
    expect(loadRecentPlayers()).toEqual(['Alice', 'Charlie']);
  });

  it('recovers safely from corrupted JSON or invalid schema', () => {
    localStorage.setItem('dart-recent-players', '{broken');
    expect(loadRecentPlayers()).toEqual([]);
    expect(localStorage.getItem('dart-recent-players')).toBeNull();

    localStorage.setItem('dart-recent-players', JSON.stringify([123, null]));
    expect(loadRecentPlayers()).toEqual([]);
    expect(localStorage.getItem('dart-recent-players')).toBeNull();
  });
});
