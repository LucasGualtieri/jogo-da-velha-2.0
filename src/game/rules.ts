import type { GameState, Mark, Move, Outcome, Position } from './types';

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;

export const other = (mark: Mark): Mark => (mark === 'X' ? 'O' : 'X');

/** Linha vencedora. Casas ou quadradões empatados não contam para ninguém. */
export function winningLine(marks: readonly (Outcome | null)[]): readonly number[] | null {
  for (const line of LINES) {
    const first = marks[line[0]];
    if (first && first !== 'draw' && first === marks[line[1]] && first === marks[line[2]]) return line;
  }
  return null;
}

function outcomeOf(marks: readonly (Outcome | null)[]): Outcome | null {
  const line = winningLine(marks);
  if (line) return marks[line[0]];
  return marks.includes(null) ? null : 'draw';
}

export function createGame(): GameState {
  return {
    cells: Array.from({ length: 9 }, () => Array<Mark | null>(9).fill(null)),
    boards: Array<Outcome | null>(9).fill(null),
    nextBoard: null,
    turn: 'X',
    outcome: null,
    moves: [],
  };
}

export function isBoardPlayable(position: Position, board: number): boolean {
  return (
    position.outcome === null &&
    position.boards[board] === null &&
    (position.nextBoard === null || position.nextBoard === board)
  );
}

export function isLegal(position: Position, { board, cell }: Move): boolean {
  return isBoardPlayable(position, board) && position.cells[board][cell] === null;
}

export function legalMoves(position: Position): Move[] {
  const moves: Move[] = [];
  for (let board = 0; board < 9; board++) {
    if (!isBoardPlayable(position, board)) continue;
    for (let cell = 0; cell < 9; cell++) {
      if (position.cells[board][cell] === null) moves.push({ board, cell });
    }
  }
  return moves;
}

/** Avança sem validar nem guardar histórico. Fora do bot, use applyMove. */
export function advance(position: Position, { board, cell }: Move): Position {
  const cells = position.cells.slice();
  const small = cells[board].slice();
  small[cell] = position.turn;
  cells[board] = small;

  let { boards, outcome } = position;
  const boardOutcome = outcomeOf(small);
  if (boardOutcome) {
    const updated = boards.slice();
    updated[board] = boardOutcome;
    boards = updated;
    outcome = outcomeOf(boards);
  }

  return {
    cells,
    boards,
    nextBoard: boards[cell] === null ? cell : null,
    turn: other(position.turn),
    outcome,
  };
}

/** Única porta de entrada das jogadas de uma partida, venham de onde vierem. */
export function applyMove(state: GameState, move: Move): GameState {
  if (!isLegal(state, move)) throw new Error(`Jogada ilegal: ${JSON.stringify(move)}`);
  return { ...advance(state, move), moves: [...state.moves, move] };
}

/** Refaz a partida a partir das jogadas. */
export const replay = (moves: readonly Move[]): GameState => moves.reduce(applyMove, createGame());
