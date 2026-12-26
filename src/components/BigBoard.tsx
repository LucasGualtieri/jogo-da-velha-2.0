import type { CSSProperties } from 'react';
import { isBoardPlayable, winningLine } from '../game/rules';
import type { GameState, Move } from '../game/types';
import { SmallBoard } from './SmallBoard';

interface Props {
  state: GameState;
  enabled: boolean;
  onPlay: (move: Move) => void;
}

export function BigBoard({ state, enabled, onPlay }: Props) {
  const last = state.moves.at(-1);
  const line = winningLine(state.boards);
  const target = state.outcome ? null : state.nextBoard;
  // Na escolha livre o bloco some a partir do quadradão para onde a jogada apontou.
  const spot = state.nextBoard ?? last?.cell ?? 4;

  return (
    <div className={`big turn-${state.turn}`} role="group" aria-label="Tabuleiro">
      <div
        className={`spotlight ${target === null ? 'is-off' : ''}`}
        style={{ '--col': spot % 3, '--row': Math.floor(spot / 3) } as CSSProperties}
      />
      <div className="rules" aria-hidden="true"><i /><i /><i /><i /></div>
      {state.cells.map((cells, board) => (
        <SmallBoard
          key={board}
          index={board}
          cells={cells}
          outcome={state.boards[board]}
          active={isBoardPlayable(state, board)}
          enabled={enabled}
          lastCell={last?.board === board ? last.cell : null}
          highlight={line ? (line.includes(board) ? 'win' : 'fade') : null}
          onPlay={onPlay}
        />
      ))}
    </div>
  );
}
