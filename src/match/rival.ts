import type { GameState, Move } from '../game/types';
import type { TimeControl } from './clock';

/**
 * Quem joga do outro lado sem tocar nesta tela. Hoje é o bot; o online entra
 * aqui, com requestMove esperando a rede e notifyMove enviando a minha jogada.
 */
export interface Rival {
  /** timeLeft: milissegundos que restam ao rival, se houver relógio. */
  requestMove(state: GameState, signal: AbortSignal, timeLeft?: number): Promise<Move>;
  notifyMove?(move: Move): void;
  dispose?(): void;
}

export interface Player {
  name: string;
  kind: 'local' | 'rival';
}

export type Seat = 0 | 1;

export interface MatchConfig {
  players: readonly [Player, Player];
  /** Quem começa joga com X. */
  starter: Seat;
  createRival?: () => Rival;
  /** Ausente = sem relógio. */
  timeControl?: TimeControl;
}
