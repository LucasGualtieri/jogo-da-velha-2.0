import { describe, expect, it } from 'vitest';
import { applyMove, createGame } from '../game/rules';
import { search } from './search';
import { medium } from './testPlayers';

describe('bot', () => {
  it('fecha a vitória imediata', () => {
    const game = createGame();
    const cells = game.cells.map((c) => c.slice());
    cells[2] = ['X', 'X', null, null, 'O', null, null, null, 'O'];
    const boards = game.boards.slice();
    boards[0] = boards[1] = 'X';
    for (const maxDepth of [1, 3, 5]) {
      expect(search({ ...game, cells, boards, nextBoard: 2 }, { maxDepth }).move).toEqual({ board: 2, cell: 2 });
    }
  });

  it('alcança ao menos 5 jogadas de profundidade em 1 segundo', () => {
    let state = createGame();
    for (let i = 0; i < 12; i++) state = applyMove(state, medium(state));
    const { depth } = search(state, { maxDepth: 81, timeMs: 1000 });
    expect(depth).toBeGreaterThanOrEqual(5);
  });
});
