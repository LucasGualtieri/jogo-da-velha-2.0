import type { Mark, Move, Outcome } from '../game/types';
import { MarkIcon } from './MarkIcon';

interface Props {
  index: number;
  cells: readonly (Mark | null)[];
  outcome: Outcome | null;
  /** É o quadradão da vez, ou um dos possíveis. */
  active: boolean;
  /** A pessoa pode tocar agora (falso enquanto o rival pensa). */
  enabled: boolean;
  lastCell: number | null;
  highlight: 'win' | 'fade' | null;
  onPlay: (move: Move) => void;
}

const NAMES = { X: 'X', O: 'O', draw: 'empate' };

export function SmallBoard({ index, cells, outcome, active, enabled, lastCell, highlight, onPlay }: Props) {
  const label = `Quadradão ${index + 1}`;
  const classes = ['small', active && 'is-active', outcome && 'is-closed', highlight && `is-${highlight}`];

  if (outcome && outcome !== 'draw') {
    return (
      <div className={classes.filter(Boolean).join(' ')} role="img" aria-label={`${label}, vencido por ${outcome}`}>
        <MarkIcon mark={outcome} className="mark-giant" />
      </div>
    );
  }

  return (
    <div
      className={classes.filter(Boolean).join(' ')}
      role="group"
      aria-label={outcome ? `${label}, ${NAMES[outcome]}` : active ? `${label}, da vez` : label}
    >
      {cells.map((mark, cell) => (
        <button
          key={cell}
          type="button"
          className={`cell ${lastCell === cell ? 'is-last' : ''}`}
          disabled={!active || !enabled || mark !== null}
          aria-label={`${label}, casa ${cell + 1}, ${mark ? NAMES[mark] : 'vazia'}`}
          onClick={() => onPlay({ board: index, cell })}
        >
          <span className="cell-face">{mark && <MarkIcon mark={mark} />}</span>
        </button>
      ))}
    </div>
  );
}
