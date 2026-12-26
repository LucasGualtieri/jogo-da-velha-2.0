import type { Move, Position } from '../game/types';
import { chooseMove, type Level } from './search';

export interface BotRequest {
  id: number;
  position: Position;
  level: Level;
}

export interface BotReply {
  id: number;
  move: Move;
}

self.onmessage = ({ data }: MessageEvent<BotRequest>) => {
  const reply: BotReply = { id: data.id, move: chooseMove(data.position, data.level) };
  self.postMessage(reply);
};
