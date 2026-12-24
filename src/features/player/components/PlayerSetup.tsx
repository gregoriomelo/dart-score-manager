import React, { useState, useRef, useEffect, useCallback, useMemo, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Plus, Target, TrendingUp, Trophy, X } from 'lucide-react';
import { GameMode } from '../../../shared/types/game';
import { GAME_CONSTANTS } from '../../../shared/utils/constants';
import {
  loadRecentPlayers,
  removeRecentPlayer,
  saveRecentPlayers,
} from '../../../shared/utils/recentPlayers';
import { validatePlayerName } from '../../../shared/utils/validation';

interface PlayerSetupProps {
  onStartGame: (
    playerNames: string[],
    gameMode: GameMode,
    startingScore: number,
    startingLives: number,
    totalRounds?: number
  ) => void;
}

const COUNTDOWN_PRESETS = [301, 501, 701, 1001] as const;
const LIVES_PRESETS = [3, 5, 7] as const;
const ROUNDS_PRESETS = [5, 10, 15, 20] as const;

const PlayerSetup: React.FC<PlayerSetupProps> = React.memo(({ onStartGame }) => {
  const { t } = useTranslation();
  const baseId = useId();

  const [playerNames, setPlayerNames] = useState<string[]>(['', '']);
  const [recentPlayers, setRecentPlayers] = useState<string[]>(loadRecentPlayers);
  const [gameMode, setGameMode] = useState<GameMode>('countdown');
  const [startingScore, setStartingScore] = useState<number>(GAME_CONSTANTS.DEFAULT_STARTING_SCORE);
  const [startingLives, setStartingLives] = useState<number>(GAME_CONSTANTS.DEFAULT_STARTING_LIVES);
  const [totalRounds, setTotalRounds] = useState<number>(10);
  const [lastAddedIndex, setLastAddedIndex] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string>('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (lastAddedIndex !== null && inputRefs.current[lastAddedIndex]) {
      inputRefs.current[lastAddedIndex]?.focus();
      setLastAddedIndex(null);
    }
  }, [lastAddedIndex]);

  const handlePlayerNameChange = useCallback(
    (index: number, name: string) => {
      setPlayerNames((prev) => {
        const next = [...prev];
        next[index] = name;
        return next;
      });
      if (validationError) {
        setValidationError('');
      }
    },
    [validationError]
  );

  const addPlayer = useCallback(() => {
    setPlayerNames((prev) => {
      if (prev.length >= GAME_CONSTANTS.MAX_PLAYERS) return prev;
      setLastAddedIndex(prev.length);
      return [...prev, ''];
    });
    setValidationError('');
  }, []);

  const removePlayer = useCallback((index: number) => {
    setPlayerNames((prev) => {
      if (prev.length <= GAME_CONSTANTS.MIN_PLAYERS) return prev;
      return prev.filter((_, i) => i !== index);
    });
    setValidationError('');
  }, []);

  const validNames = useMemo(
    () => playerNames.map((n) => n.trim()).filter((n) => n.length > 0),
    [playerNames]
  );

  const canStart = validNames.length >= GAME_CONSTANTS.MIN_PLAYERS;

  const activeNamesSet = useMemo(
    () => new Set(playerNames.map((n) => n.trim().toLowerCase()).filter(Boolean)),
    [playerNames]
  );

  const handleSelectRecent = useCallback((name: string) => {
    setPlayerNames((prev) => {
      const normalized = name.toLowerCase();
      if (prev.some((p) => p.trim().toLowerCase() === normalized)) {
        return prev;
      }
      const emptyIndex = prev.findIndex((p) => p.trim() === '');
      if (emptyIndex !== -1) {
        const next = [...prev];
        next[emptyIndex] = name;
        return next;
      }
      if (prev.length < GAME_CONSTANTS.MAX_PLAYERS) {
        return [...prev, name];
      }
      return prev;
    });
    setValidationError('');
  }, []);

  const handleRemoveRecent = useCallback((name: string) => {
    setRecentPlayers(removeRecentPlayer(name));
  }, []);

  const handleStart = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (validNames.length < GAME_CONSTANTS.MIN_PLAYERS) {
        setValidationError(t('errors.tooFewPlayers'));
        return;
      }

      const hasInvalid = validNames.some((name) => !validatePlayerName(name).isValid);
      if (hasInvalid) {
        setValidationError(t('errors.invalidPlayerName'));
        return;
      }

      const safeScore = Math.max(1, Math.min(1000, Number.isFinite(startingScore) ? startingScore : 501));
      const safeLives = Math.max(1, Math.min(10, Number.isFinite(startingLives) ? startingLives : 5));
      const safeRounds = Math.max(1, Math.min(50, Number.isFinite(totalRounds) ? totalRounds : 10));

      setRecentPlayers(saveRecentPlayers(validNames));
      onStartGame(validNames, gameMode, safeScore, safeLives, safeRounds);
    },
    [validNames, gameMode, startingScore, startingLives, totalRounds, onStartGame, t]
  );

  const modeOptions: Array<{
    mode: GameMode;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      mode: 'countdown',
      label: t('game.modes.countdown'),
      subtitle: t('game.modes.countdownSubtitle'),
      icon: <Target className="h-5 w-5" />,
    },
    {
      mode: 'high-low',
      label: t('game.modes.highLow'),
      subtitle: t('game.modes.highLowSubtitle'),
      icon: <TrendingUp className="h-5 w-5" />,
    },
    {
      mode: 'rounds',
      label: t('game.modes.rounds'),
      subtitle: t('game.modes.roundsSubtitle'),
      icon: <Trophy className="h-5 w-5" />,
    },
  ];

  const renderPresets = (
    presets: readonly number[],
    value: number,
    onChange: (v: number) => void,
    label: string,
    inputId: string,
    min: number,
    max: number
  ) => (
    <div className="space-y-2.5">
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
      >
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((preset) => {
          const active = value === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              aria-pressed={active}
              className={`h-11 min-w-14 rounded-xl border px-3.5 text-sm font-bold tabular-nums transition active:scale-95 ${
                active
                  ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/25'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {preset}
            </button>
          );
        })}
        <input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const parsed = parseInt(e.target.value, 10);
            if (!Number.isNaN(parsed)) {
              onChange(parsed);
            } else if (e.target.value === '') {
              onChange(presets[1] ?? presets[0]);
            }
          }}
          aria-label={label}
          className="h-11 w-24 rounded-xl border border-slate-200 bg-white px-3 text-center text-sm font-bold tabular-nums text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-6 sm:py-10">
      <form
        onSubmit={handleStart}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-7 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-black/30"
        aria-labelledby={`${baseId}-heading`}
      >
        <h1
          id={`${baseId}-heading`}
          className="sr-only"
        >
          {t('app.title')}
        </h1>

        <div className="space-y-2.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('game.modes.label')}
          </span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3" role="group" aria-label={t('game.modes.label')}>
            {modeOptions.map(({ mode, label, subtitle, icon }) => {
              const active = gameMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setGameMode(mode)}
                  aria-pressed={active}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.98] sm:flex-col sm:items-start sm:gap-2 ${
                    active
                      ? 'border-amber-500 bg-amber-500/10 text-slate-900 ring-1 ring-amber-500/40 dark:bg-amber-500/15 dark:text-white'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold leading-tight">{label}</div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {gameMode === 'countdown' &&
          renderPresets(
            COUNTDOWN_PRESETS,
            startingScore,
            setStartingScore,
            t('game.setup.startingScore'),
            `${baseId}-starting-score`,
            1,
            1000
          )}

        {gameMode === 'high-low' &&
          renderPresets(
            LIVES_PRESETS,
            startingLives,
            setStartingLives,
            t('game.setup.startingLives'),
            `${baseId}-starting-lives`,
            1,
            10
          )}

        {gameMode === 'rounds' &&
          renderPresets(
            ROUNDS_PRESETS,
            totalRounds,
            setTotalRounds,
            t('game.setup.totalRounds'),
            `${baseId}-total-rounds`,
            1,
            50
          )}

        <div className="space-y-2.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('game.setup.playersSection')}
          </span>

          {recentPlayers.length > 0 && (
            <div className="space-y-1.5" data-testid="recent-players">
              <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {t('game.setup.recentPlayers')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {recentPlayers.map((recentName) => {
                  const isAdded = activeNamesSet.has(recentName.toLowerCase());
                  const canAddMore =
                    playerNames.some((p) => p.trim() === '') ||
                    playerNames.length < GAME_CONSTANTS.MAX_PLAYERS;
                  return (
                    <div
                      key={recentName}
                      className={`inline-flex items-center overflow-hidden rounded-full border text-xs font-semibold transition ${
                        isAdded
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={isAdded || !canAddMore}
                        aria-pressed={isAdded}
                        onClick={() => handleSelectRecent(recentName)}
                        data-testid={`recent-player-${recentName}`}
                        className="h-8 pl-3 pr-1.5 transition hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {recentName}
                      </button>
                      <button
                        type="button"
                        aria-label={t('game.setup.removeRecentPlayer', { name: recentName })}
                        onClick={() => handleRemoveRecent(recentName)}
                        className="inline-flex h-8 w-7 items-center justify-center text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            {playerNames.map((name, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  id={`${baseId}-player-${index}`}
                  type="text"
                  value={name}
                  onChange={(e) => handlePlayerNameChange(index, e.target.value)}
                  maxLength={GAME_CONSTANTS.MAX_PLAYER_NAME_LENGTH}
                  placeholder={t('game.placeholders.playerName', { index: index + 1 })}
                  aria-label={t('game.placeholders.playerName', { index: index + 1 })}
                  autoComplete="off"
                  className="h-12 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                />
                {playerNames.length > GAME_CONSTANTS.MIN_PLAYERS && (
                  <button
                    type="button"
                    onClick={() => removePlayer(index)}
                    aria-label={t('game.setup.removePlayer', { index: index + 1 })}
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-500 active:scale-95 dark:border-slate-700 dark:text-slate-400"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {playerNames.length < GAME_CONSTANTS.MAX_PLAYERS && (
            <button
              type="button"
              onClick={addPlayer}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 text-sm font-semibold text-slate-600 transition hover:border-amber-500 hover:text-amber-600 active:scale-[0.99] dark:border-slate-700 dark:text-slate-300 dark:hover:border-amber-500 dark:hover:text-amber-400"
            >
              <Plus className="h-4 w-4" />
              <span>{t('game.setup.addPlayer')}</span>
            </button>
          )}
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400"
          >
            {validationError}
          </div>
        )}

        <button
          type="submit"
          disabled={!canStart}
          className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-amber-500 text-base font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>{t('game.setup.startGame')}</span>
        </button>
      </form>
    </div>
  );
});

PlayerSetup.displayName = 'PlayerSetup';

export default PlayerSetup;
