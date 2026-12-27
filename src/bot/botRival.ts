import type { Move } from '../game/types';
import type { Rival } from '../match/rival';
import { HARD_TIME_MS, type Level } from './search';
import type { BotReply, BotRequest } from './worker';

/** Abaixo disso a resposta parece instantânea e fica difícil de acompanhar. */
const MIN_THINKING_MS = 650;
/** Com pouco relógio, gasta no máximo esta fração do que resta. */
const CLOCK_SHARE = 1 / 20;

export function createBotRival(level: Level): Rival {
  let worker: Worker | undefined;
  let lastId = 0;

  const ask = (request: BotRequest) =>
    new Promise<Move>((resolve, reject) => {
      worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      const current = worker;
      const onMessage = ({ data }: MessageEvent<BotReply>) => {
        if (data.id !== request.id) return;
        stopListening();
        resolve(data.move);
      };
      const onError = (event: ErrorEvent) => {
        stopListening();
        current.terminate();
        if (worker === current) worker = undefined;
        reject(new Error(event.message || 'O bot não carregou'));
      };
      const stopListening = () => {
        current.removeEventListener('message', onMessage);
        current.removeEventListener('error', onError);
      };
      current.addEventListener('message', onMessage);
      current.addEventListener('error', onError);
      current.postMessage(request);
    });

  return {
    async requestMove({ cells, boards, nextBoard, turn, outcome }, _signal, timeLeft = Infinity) {
      const budget = timeLeft * CLOCK_SHARE;
      const position = { cells, boards, nextBoard, turn, outcome };
      const [move] = await Promise.all([
        ask({ id: ++lastId, position, level, timeMs: Math.min(HARD_TIME_MS, budget) }),
        new Promise((resolve) => setTimeout(resolve, Math.min(MIN_THINKING_MS, budget))),
      ]);
      return move;
    },
    dispose: () => worker?.terminate(),
  };
}
