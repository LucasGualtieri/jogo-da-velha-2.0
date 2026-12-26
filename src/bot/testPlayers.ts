import { applyMove, createGame, legalMoves } from '../game/rules';
import type { GameState, Move } from '../game/types';
import { chooseMove, search } from './search';

export type Player = (state: GameState) => Move;
export const random: Player = (state) => {
  const moves = legalMoves(state);
  return moves[Math.floor(Math.random() * moves.length)];
};
export const easy: Player = (state) => chooseMove(state, 'easy');
export const medium: Player = (state) => chooseMove(state, 'medium');
// O difícil com menos tempo, para o teste não demorar minutos.
export const hard: Player = (state) => search(state, { maxDepth: 81, timeMs: 40 }).move;

/** Pontos do primeiro jogador: vitória 1, velha 0,5. applyMove acusa jogada ilegal. */
export function series(a: Player, b: Player, games: number): number {
  let points = 0;
  for (let i = 0; i < games; i++) {
    const aMark = i % 2 ? 'O' : 'X';
    let state = createGame();
    while (!state.outcome) state = applyMove(state, (state.turn === aMark ? a : b)(state));
    points += state.outcome === aMark ? 1 : state.outcome === 'draw' ? 0.5 : 0;
  }
  return points / games;
}
