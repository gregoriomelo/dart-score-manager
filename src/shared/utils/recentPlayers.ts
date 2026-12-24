import { z } from 'zod';
import { GAME_CONSTANTS } from './constants';

const RECENT_PLAYERS_KEY = 'dart-recent-players';
const MAX_RECENT_PLAYERS = 12;

const RecentPlayersSchema = z.array(
  z.string().trim().min(1).max(GAME_CONSTANTS.MAX_PLAYER_NAME_LENGTH)
);

const dedupeAndCap = (names: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of names) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > GAME_CONSTANTS.MAX_PLAYER_NAME_LENGTH) {
      continue;
    }
    const key = trimmed.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(trimmed);
    if (result.length >= MAX_RECENT_PLAYERS) {
      break;
    }
  }

  return result;
};

const persist = (names: string[]): void => {
  try {
    localStorage.setItem(RECENT_PLAYERS_KEY, JSON.stringify(names));
  } catch {
    // Ignore storage quota/access errors
  }
};

export const loadRecentPlayers = (): string[] => {
  try {
    const raw = localStorage.getItem(RECENT_PLAYERS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    const result = RecentPlayersSchema.safeParse(parsed);
    if (!result.success) {
      localStorage.removeItem(RECENT_PLAYERS_KEY);
      return [];
    }
    return dedupeAndCap(result.data);
  } catch {
    try {
      localStorage.removeItem(RECENT_PLAYERS_KEY);
    } catch {
      // Ignore storage errors
    }
    return [];
  }
};

export const saveRecentPlayers = (names: string[]): string[] => {
  const existing = loadRecentPlayers();
  const updated = dedupeAndCap([...names, ...existing]);
  persist(updated);
  return updated;
};

export const removeRecentPlayer = (name: string): string[] => {
  const target = name.trim().toLowerCase();
  const updated = loadRecentPlayers().filter((item) => item.toLowerCase() !== target);
  persist(updated);
  return updated;
};
