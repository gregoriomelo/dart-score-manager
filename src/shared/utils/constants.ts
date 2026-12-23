// Game Configuration Constants
export const GAME_CONSTANTS = {
  // Score limits
  MIN_SCORE: 0,
  MAX_SCORE: 180,

  // Default starting values
  DEFAULT_STARTING_SCORE: 501,
  DEFAULT_STARTING_LIVES: 5,

  // Player limits
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 8,

  // Input limits
  MAX_PLAYER_NAME_LENGTH: 20,

  // Game modes
  GAME_MODES: {
    COUNTDOWN: 'countdown',
    HIGH_LOW: 'high-low',
    ROUNDS: 'rounds',
  } as const,
} as const;
