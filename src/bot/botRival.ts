import type { Move } from '../game/types';
import type { Rival } from '../match/rival';
import type { Level } from './search';
import type { BotReply, BotRequest } from './worker';

/** Abaixo disso a resposta parece instantânea e fica difícil de acompanhar. */
const MIN_THINKING_MS = 650;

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
    async requestMove({ cells, boards, nextBoard, turn, outcome }) {
      const position = { cells, boards, nextBoard, turn, outcome };
      const [move] = await Promise.all([
        ask({ id: ++lastId, position, level }),
        new Promise((resolve) => setTimeout(resolve, MIN_THINKING_MS)),
      ]);
      return move;
    },
    dispose: () => worker?.terminate(),
  };
}
