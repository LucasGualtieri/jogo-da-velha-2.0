import { useEffect, useRef, useState } from 'react';
import { applyMove, createGame, isLegal } from '../game/rules';
import type { GameState, Mark, Move } from '../game/types';
import type { MatchConfig, Rival, Seat } from './rival';

export const markOf = (config: MatchConfig, seat: Seat): Mark => (seat === config.starter ? 'X' : 'O');

export const seatOf = (config: MatchConfig, mark: Mark): Seat =>
  markOf(config, 0) === mark ? 0 : 1;

export function useMatch(config: MatchConfig) {
  const [state, setState] = useState<GameState>(createGame);
  const [failed, setFailed] = useState(false);
  const rival = useRef<Rival | undefined>(undefined);

  const isLocalTurn = !state.outcome && config.players[seatOf(config, state.turn)].kind === 'local';
  const isRivalTurn = !state.outcome && !isLocalTurn;

  useEffect(() => {
    const current = config.createRival?.();
    rival.current = current;
    return () => current?.dispose?.();
  }, [config]);

  useEffect(() => {
    if (!isRivalTurn || failed) return;
    const controller = new AbortController();
    rival.current
      ?.requestMove(state, controller.signal)
      .then((move) => {
        if (!controller.signal.aborted) setState(applyMove(state, move));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, [state, isRivalTurn, failed]);

  function play(move: Move) {
    if (!isLocalTurn || !isLegal(state, move)) return;
    setState(applyMove(state, move));
    rival.current?.notifyMove?.(move);
  }

  return { state, isLocalTurn, failed, retry: () => setFailed(false), play };
}
