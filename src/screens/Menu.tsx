import { useState } from 'react';
import { ClockDialog } from '../components/ClockDialog';
import { HowToPlay } from '../components/HowToPlay';
import { MarkIcon } from '../components/MarkIcon';
import { formatControl, type TimeControl } from '../match/clock';
import type { Mode } from './Setup';

const SAMPLE = ['X', null, 'O', null, 'X', null, 'O', null, 'X'] as const;

interface Props {
  timeControl: TimeControl | null;
  onTimeControl: (value: TimeControl | null) => void;
  onChoose: (mode: Mode) => void;
}

export function Menu({ timeControl, onTimeControl, onChoose }: Props) {
  const [open, setOpen] = useState<'help' | 'clock' | null>(null);
  return (
    <main className="menu">
      <div className="poster" aria-hidden="true">
        <MarkIcon mark="O" className="poster-o" />
        <MarkIcon mark="X" className="poster-x" />
        <div className="poster-small">
          {SAMPLE.map((mark, i) => (
            <span key={i}>{mark && <MarkIcon mark={mark} />}</span>
          ))}
        </div>
      </div>
      <div className="menu-content">
        <h1>Jogo da Velha <span>2.0</span></h1>
        <nav className="menu-actions">
          <button type="button" className="button button-X" onClick={() => onChoose('solo')}>Contra o bot</button>
          <button type="button" className="button button-O" onClick={() => onChoose('duo')}>Dois jogadores</button>
          <button type="button" className="button button-clock" onClick={() => setOpen('clock')}>
            Relógio <span>{timeControl ? formatControl(timeControl) : 'Sem relógio'}</span>
          </button>
          <button type="button" className="link" onClick={() => setOpen('help')}>Como jogar</button>
        </nav>
      </div>
      {open === 'help' && <HowToPlay onClose={() => setOpen(null)} />}
      {open === 'clock' && <ClockDialog value={timeControl} onChange={onTimeControl} onClose={() => setOpen(null)} />}
    </main>
  );
}
