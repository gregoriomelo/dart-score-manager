import { z } from 'zod';
import { GameState } from '../types/game';

const STORAGE_KEY = 'dart-score-manager-state-v2';
const LEGACY_STORAGE_KEY = 'dart-score-manager-game-state';

const TimestampSchema = z
  .union([z.date(), z.string(), z.number()])
  .transform((value, ctx) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid timestamp',
      });
      return z.NEVER;
    }
    return date;
  });

const ScoreHistoryEntrySchema = z.object({
  score: z.number(),
  previousScore: z.number(),
  timestamp: TimestampSchema,
  turnNumber: z.number(),
  challengeDirection: z.enum(['higher', 'lower']).optional(),
  challengeTarget: z.number().optional(),
  challengerId: z.string().optional(),
  passedChallenge: z.boolean().optional(),
  livesBefore: z.number().optional(),
  livesAfter: z.number().optional(),
  roundNumber: z.number().optional(),
  note: z.string().optional(),
});

const BasePlayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  isWinner: z.boolean(),
  scoreHistory: z.array(ScoreHistoryEntrySchema),
});

const CountdownPlayerSchema = BasePlayerSchema.extend({
  score: z.number(),
  turnStartScore: z.number(),
});

const HighLowPlayerSchema = BasePlayerSchema.extend({
  score: z.number(),
  lives: z.number(),
  turnStartScore: z.number(),
});

const RoundsPlayerSchema = BasePlayerSchema.extend({
  totalScore: z.number(),
  currentRoundScore: z.number(),
  roundsCompleted: z.number(),
  turnStartScore: z.number(),
});

const HighLowChallengeSchema = z.object({
  playerId: z.string(),
  targetScore: z.number(),
  direction: z.enum(['higher', 'lower']),
});

const BaseGameStateSchema = z.object({
  currentPlayerIndex: z.number().int().min(0),
  gameFinished: z.boolean(),
  lastThrowWasBust: z.boolean(),
});

const CountdownGameStateSchema = BaseGameStateSchema.extend({
  gameMode: z.literal('countdown'),
  players: z.array(CountdownPlayerSchema),
  winner: CountdownPlayerSchema.nullable(),
  startingScore: z.number().positive(),
});

const HighLowGameStateSchema = BaseGameStateSchema.extend({
  gameMode: z.literal('high-low'),
  players: z.array(HighLowPlayerSchema),
  winner: HighLowPlayerSchema.nullable(),
  startingLives: z.number().int().positive(),
  highLowChallenge: HighLowChallengeSchema.optional(),
});

const RoundsGameStateSchema = BaseGameStateSchema.extend({
  gameMode: z.literal('rounds'),
  players: z.array(RoundsPlayerSchema),
  winner: RoundsPlayerSchema.nullable(),
  totalRounds: z.number().int().positive(),
  currentRound: z.number().int().positive(),
});

const GameStateSchema = z.discriminatedUnion('gameMode', [
  CountdownGameStateSchema,
  HighLowGameStateSchema,
  RoundsGameStateSchema,
]);

export const saveGameState = (gameState: GameState): void => {
  try {
    const serialized = JSON.stringify(gameState);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.warn('Failed to save game state:', error);
  }
};

export const loadGameState = (): GameState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    const result = GameStateSchema.safeParse(parsed);

    if (!result.success) {
      console.warn('Invalid stored game state; clearing:', result.error.issues);
      clearGameState();
      return null;
    }

    return result.data as GameState;
  } catch {
    clearGameState();
    return null;
  }
};

export const clearGameState = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear game state:', error);
  }
};
