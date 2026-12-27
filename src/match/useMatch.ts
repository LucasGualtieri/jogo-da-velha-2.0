import { useEffect, useRef, useState } from 'react';
import { applyMove, createGame, isLegal, other } from '../game/rules';
import type { GameState, Mark, Move } from '../game/types';
import { createClock, press, timeLeft, type Clock } from './clock';
import type { MatchConfig, Rival, Seat } from './rival';

export const markOf = (config: MatchConfig, seat: Seat): Mark => (seat === config.starter ? 'X' : 'O');

export const seatOf = (config: MatchConfig, mark: Mark): Seat =>
  markOf(config, 0) === mark ? 0 : 1;

interface MatchState {
  game: GameState;
  clock: Clock | null;
  /** Quem perdeu por tempo. */
  timedOut: Mark | null;
}

const flag = (match: MatchState): MatchState => {
  const loser = match.game.turn;
  return {
    game: { ...match.game, outcome: other(loser) },
    clock: match.clock && { remaining: { ...match.clock.remaining, [loser]: 0 }, since: null },
    timedOut: loser,
  };
};

export function useMatch(config: MatchConfig) {
  const { timeControl } = config;
  const [match, setMatch] = useState<MatchState>(() => ({
    game: createGame(),
    clock: timeControl ? createClock(timeControl) : null,
    timedOut: null,
  }));
  const [failed, setFailed] = useState(false);
  const rival = useRef<Rival | undefined>(undefined);

  const { game, clock, timedOut } = match;
  const isLocalTurn = !game.outcome && config.players[seatOf(config, game.turn)].kind === 'local';
  const isRivalTurn = !game.outcome && !isLocalTurn;

  /** Jogar e apertar o relógio são um gesto só. */
  function commit(move: Move) {
    const now = Date.now();
    if (clock && timeLeft(clock, game.turn, game.turn, now) === 0) return setMatch(flag(match));
    const next = applyMove(game, move);
    const pressed = clock && timeControl ? press(clock, game.turn, timeControl, now) : null;
    setMatch({ game: next, clock: pressed && next.outcome ? { ...pressed, since: null } : pressed, timedOut: null });
  }

  useEffect(() => {
    const current = config.createRival?.();
    rival.current = current;
    return () => current?.dispose?.();
  }, [config]);

  useEffect(() => {
    if (!isRivalTurn || failed) return;
    const controller = new AbortController();
    const left = clock ? timeLeft(clock, game.turn, game.turn, Date.now()) : undefined;
    rival.current
      ?.requestMove(game, controller.signal, left)
      .then((move) => {
        if (!controller.signal.aborted) commit(move);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, [match, isRivalTurn, failed]);

  // Queda da bandeira. Uma falha do rival não conta como tempo gasto.
  useEffect(() => {
    if (!clock || clock.since === null || game.outcome || failed) return;
    const timer = setTimeout(() => setMatch(flag(match)), timeLeft(clock, game.turn, game.turn, Date.now()));
    return () => clearTimeout(timer);
  }, [match, failed]);

  function play(move: Move) {
    if (!isLocalTurn || !isLegal(game, move)) return;
    commit(move);
    rival.current?.notifyMove?.(move);
  }

  function retry() {
    if (clock && clock.since !== null) setMatch({ ...match, clock: { ...clock, since: Date.now() } });
    setFailed(false);
  }

  return { state: game, clock, timedOut, isLocalTurn, failed, retry, play };
}
