import { advance, legalMoves } from '../game/rules';
import type { Move, Position } from '../game/types';
import { evaluate } from './evaluate';

export type Level = 'easy' | 'medium' | 'hard';

const WIN = 1_000_000;
const EASY_MISTAKE = 0.3;
export const HARD_TIME_MS = 1000;
const CELL_ORDER = [2, 1, 2, 1, 3, 1, 2, 1, 2];

class OutOfTime extends Error {}

interface Limits {
  maxDepth: number;
  timeMs?: number;
}

interface Child {
  move: Move;
  position: Position;
  order: number;
}

/** Jogadas promissoras primeiro: é o que faz a poda alfa-beta render. */
function children(position: Position): Child[] {
  const list = legalMoves(position).map((move) => {
    const next = advance(position, move);
    let order = CELL_ORDER[move.cell];
    if (next.outcome) order += 1000;
    else if (next.boards !== position.boards) order += 100;
    if (next.nextBoard === null) order -= 50;
    return { move, position: next, order };
  });
  return list.sort((a, b) => b.order - a.order);
}

function negamax(position: Position, depth: number, alpha: number, beta: number, deadline: number): number {
  if (performance.now() > deadline) throw new OutOfTime();
  // Quem joga agora é sempre quem sofreu a derrota. Perder mais tarde é melhor.
  if (position.outcome) return position.outcome === 'draw' ? 0 : -WIN - depth;
  if (depth === 0) return evaluate(position);

  let best = -Infinity;
  for (const child of children(position)) {
    const score = -negamax(child.position, depth - 1, -beta, -alpha, deadline);
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/** Minimax com poda alfa-beta, aprofundando uma jogada por vez até o limite. */
export function search(position: Position, { maxDepth, timeMs = Infinity }: Limits): { move: Move; depth: number } {
  const deadline = performance.now() + timeMs;
  // O embaralho faz o bot variar entre jogadas equivalentes.
  let root = children(position)
    .map((child) => ({ child, key: child.order + Math.random() }))
    .sort((a, b) => b.key - a.key)
    .map(({ child }) => child);
  if (root.length === 0) throw new Error('A partida já acabou');

  let reached = 0;
  for (let depth = 1; depth <= maxDepth; depth++) {
    let alpha = -Infinity;
    let best = root[0];
    try {
      for (const child of root) {
        const score = -negamax(child.position, depth - 1, -Infinity, -alpha, deadline);
        if (score > alpha) {
          alpha = score;
          best = child;
        }
      }
    } catch (error) {
      if (error instanceof OutOfTime) break;
      throw error;
    }
    root = [best, ...root.filter((child) => child !== best)];
    reached = depth;
    if (Math.abs(alpha) >= WIN) break;
  }
  return { move: root[0].move, depth: reached };
}

export function chooseMove(position: Position, level: Level, timeMs = HARD_TIME_MS): Move {
  if (level === 'easy' && Math.random() < EASY_MISTAKE) {
    const moves = legalMoves(position);
    return moves[Math.floor(Math.random() * moves.length)];
  }
  if (level === 'easy') return search(position, { maxDepth: 1 }).move;
  if (level === 'medium') return search(position, { maxDepth: 3 }).move;
  return search(position, { maxDepth: 81, timeMs }).move;
}
