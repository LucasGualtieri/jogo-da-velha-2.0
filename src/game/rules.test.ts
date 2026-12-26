import { describe, expect, it } from 'vitest';
import { applyMove, createGame, isLegal, legalMoves, LINES, replay, winningLine } from './rules';
import type { GameState, Mark, Outcome } from './types';

const with_ = (patch: Partial<GameState>): GameState => ({ ...createGame(), ...patch });
const small = (text: string) => [...text].map((c) => (c === '.' ? null : (c as Mark)));
const cellsWith = (boards: Record<number, string>) =>
  createGame().cells.map((cells, i) => (boards[i] ? small(boards[i]) : cells));

describe('regras', () => {
  it('começa com X e escolha livre', () => {
    expect(createGame().turn).toBe('X');
    expect(legalMoves(createGame())).toHaveLength(81);
  });

  it('manda o adversário para o quadradão da casa jogada', () => {
    const state = applyMove(createGame(), { board: 4, cell: 2 });
    expect(state.turn).toBe('O');
    expect(state.nextBoard).toBe(2);
    expect(legalMoves(state).every((m) => m.board === 2)).toBe(true);
    expect(legalMoves(state)).toHaveLength(9);
  });

  it.each<Outcome>(['X', 'draw'])('libera a escolha quando o destino está fechado (%s)', (closed) => {
    const boards = createGame().boards.slice();
    boards[2] = closed;
    const state = applyMove(with_({ boards }), { board: 4, cell: 2 });
    expect(state.nextBoard).toBeNull();
    expect(new Set(legalMoves(state).map((m) => m.board))).toEqual(new Set([0, 1, 3, 4, 5, 6, 7, 8]));
  });

  it('libera a escolha quando a jogada fecha o próprio destino', () => {
    const state = applyMove(with_({ cells: cellsWith({ 2: 'XX.......' }) }), { board: 2, cell: 2 });
    expect(state.boards[2]).toBe('X');
    expect(state.nextBoard).toBeNull();
  });

  it('marca quadradão cheio sem vencedor como empate', () => {
    const state = applyMove(with_({ cells: cellsWith({ 0: 'XOXXOOOX.' }) }), { board: 0, cell: 8 });
    expect(state.boards[0]).toBe('draw');
    expect(state.outcome).toBeNull();
  });

  it.each(LINES.map((l) => [l]))('reconhece a vitória na linha %j', (line) => {
    const boards: (Outcome | null)[] = Array(9).fill(null);
    boards[line[0]] = boards[line[1]] = 'X';
    const state = applyMove(with_({ boards, cells: cellsWith({ [line[2]]: 'XX.......' }) }), { board: line[2], cell: 2 });
    expect(state.outcome).toBe('X');
    expect(legalMoves(state)).toHaveLength(0);
  });

  it('não conta linha de quadradões empatados', () => {
    expect(winningLine(['draw', 'draw', 'draw', null, null, null, null, null, null])).toBeNull();
  });

  it('dá velha quando tudo fecha sem linha', () => {
    const boards: (Outcome | null)[] = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', null];
    const state = applyMove(with_({ boards, cells: cellsWith({ 8: 'XOXXOOOX.' }) }), { board: 8, cell: 8 });
    expect(state.outcome).toBe('draw');
  });

  it('recusa jogadas ilegais', () => {
    const state = applyMove(createGame(), { board: 4, cell: 4 });
    expect(isLegal(state, { board: 4, cell: 4 })).toBe(false);
    expect(() => applyMove(state, { board: 4, cell: 4 })).toThrow();
    expect(() => applyMove(state, { board: 0, cell: 0 })).toThrow();
  });

  it('refaz partidas inteiras a partir das jogadas', () => {
    for (let game = 0; game < 50; game++) {
      let state = createGame();
      while (!state.outcome) {
        const moves = legalMoves(state);
        state = applyMove(state, moves[Math.floor(Math.random() * moves.length)]);
      }
      expect(replay(state.moves)).toEqual(state);
    }
  });
});
