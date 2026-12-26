import { LINES } from '../game/rules';
import type { Mark, Outcome, Position } from '../game/types';

/** Centro participa de 4 linhas, cantos de 3, lados de 2. */
const PLACE = [3, 2, 3, 2, 4, 2, 3, 2, 3];

const BOARD_WON = 30;
const BIG_TWO = 120;
const BIG_ONE = 15;
const SMALL_TWO = 5;
const FREE_CHOICE = 25;

function lineScore(marks: readonly (Outcome | null)[], me: Mark, one: number, two: number): number {
  let score = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    let dead = false;
    for (const i of line) {
      const mark = marks[i];
      if (mark === null) continue;
      if (mark === 'draw') dead = true;
      else if (mark === me) mine++;
      else theirs++;
    }
    if (dead || (mine && theirs)) continue;
    if (mine) score += mine === 2 ? two : one;
    else if (theirs) score -= theirs === 2 ? two : one;
  }
  return score;
}

/** Estimativa de uma partida em andamento, do ponto de vista de quem joga agora. */
export function evaluate(position: Position): number {
  const me = position.turn;
  let score = lineScore(position.boards, me, BIG_ONE, BIG_TWO);
  for (let board = 0; board < 9; board++) {
    const outcome = position.boards[board];
    if (outcome === null) score += (lineScore(position.cells[board], me, 1, SMALL_TWO) * PLACE[board]) / 2;
    else if (outcome !== 'draw') score += (outcome === me ? 1 : -1) * BOARD_WON * PLACE[board];
  }
  return position.nextBoard === null ? score + FREE_CHOICE : score;
}
