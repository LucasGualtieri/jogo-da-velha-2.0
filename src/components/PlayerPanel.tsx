import type { Mark } from '../game/types';
import { MarkIcon } from './MarkIcon';

interface Props {
  name: string;
  mark: Mark;
  active: boolean;
  hint: string;
  className: string;
}

export function PlayerPanel({ name, mark, active, hint, className }: Props) {
  return (
    <section className={`panel panel-${mark} ${active ? 'is-active' : ''} ${className}`}>
      <MarkIcon mark={mark} />
      <div className="panel-text">
        <h2>{name}</h2>
        <p>{active ? hint : ' '}</p>
      </div>
    </section>
  );
}
