import { useState } from 'react';
import { HowToPlay } from '../components/HowToPlay';
import { MarkIcon } from '../components/MarkIcon';
import type { Mode } from './Setup';

const SAMPLE = ['X', null, 'O', null, 'X', null, 'O', null, 'X'] as const;

export function Menu({ onChoose }: { onChoose: (mode: Mode) => void }) {
  const [help, setHelp] = useState(false);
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
          <button type="button" className="link" onClick={() => setHelp(true)}>Como jogar</button>
        </nav>
      </div>
      {help && <HowToPlay onClose={() => setHelp(false)} />}
    </main>
  );
}
