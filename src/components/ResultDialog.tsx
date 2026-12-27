import type { Outcome } from '../game/types';
import { Dialog } from './Dialog';
import { MarkIcon } from './MarkIcon';

interface Props {
  outcome: Outcome;
  winnerName: string | null;
  /** Quem perdeu por tempo, se foi o caso. */
  timedOutName: string | null;
  onRematch: () => void;
  onMenu: () => void;
  onClose: () => void;
}

export function ResultDialog({ outcome, winnerName, timedOutName, onRematch, onMenu, onClose }: Props) {
  const title = winnerName ? `${winnerName} venceu` : 'Deu velha';
  return (
    <Dialog className={`result result-${outcome}`} label={title} onClose={onClose}>
      <div className="result-marks">
        {outcome !== 'O' && <MarkIcon mark="X" />}
        {outcome !== 'X' && <MarkIcon mark="O" />}
      </div>
      <h2>{winnerName ? <><span>{winnerName}</span> venceu</> : title}</h2>
      {timedOutName && <p>O tempo de {timedOutName} acabou.</p>}
      <button type="button" className="button" onClick={onRematch}>Jogar de novo</button>
      <div className="row">
        <button type="button" className="link" onClick={onClose}>Ver tabuleiro</button>
        <button type="button" className="link" onClick={onMenu}>Menu</button>
      </div>
    </Dialog>
  );
}
