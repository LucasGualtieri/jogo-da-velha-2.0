export type Mark = 'X' | 'O';
export type Outcome = Mark | 'draw';

/** Índices de 0 a 8, da esquerda para a direita e de cima para baixo. */
export interface Move {
  board: number;
  cell: number;
}

/** O necessário para saber o que pode ser jogado agora. */
export interface Position {
  cells: readonly (readonly (Mark | null)[])[];
  boards: readonly (Outcome | null)[];
  /** Quadradão obrigatório, ou null quando a escolha é livre. */
  nextBoard: number | null;
  turn: Mark;
  outcome: Outcome | null;
}

export interface GameState extends Position {
  moves: readonly Move[];
}
