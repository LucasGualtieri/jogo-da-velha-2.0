import { useState, type FormEvent } from 'react';
import { createBotRival } from '../bot/botRival';
import type { Level } from '../bot/search';
import { MarkIcon } from '../components/MarkIcon';
import { formatControl, type TimeControl } from '../match/clock';
import type { MatchConfig, Seat } from '../match/rival';

export type Mode = 'solo' | 'duo';

interface Props {
  mode: Mode;
  timeControl: TimeControl | null;
  onBack: () => void;
  onStart: (config: MatchConfig) => void;
}

const LEVELS: [Level, string][] = [['easy', 'Fácil'], ['medium', 'Médio'], ['hard', 'Difícil']];

function Choice<T extends string | number>({ legend, name, options, value, onChange }: {
  legend: string;
  name: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div>
        {options.map(([option, label]) => (
          <label key={option}>
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Setup({ mode, timeControl, onBack, onStart }: Props) {
  const solo = mode === 'solo';
  const defaults = solo ? ['Você', 'Bot'] : ['Jogador 1', 'Jogador 2'];
  const [names, setNames] = useState(defaults);
  const [level, setLevel] = useState<Level>('medium');
  const [starter, setStarter] = useState<Seat>(0);

  const nameOf = (seat: Seat) => names[seat].trim() || defaults[seat];

  function submit(event: FormEvent) {
    event.preventDefault();
    onStart({
      players: [
        { name: nameOf(0), kind: 'local' },
        { name: nameOf(1), kind: solo ? 'rival' : 'local' },
      ],
      starter,
      createRival: solo ? () => createBotRival(level) : undefined,
      timeControl: timeControl ?? undefined,
    });
  }

  const seats: Seat[] = solo ? [0] : [0, 1];
  return (
    <main className="setup">
      <button type="button" className="link" onClick={onBack}>Voltar</button>
      <form onSubmit={submit}>
        <h1>{solo ? 'Contra o bot' : 'Dois jogadores'}</h1>
        {seats.map((seat) => (
          <label key={seat} className="field">
            <span>{solo ? 'Seu nome' : `Nome ${seat + 1}`}</span>
            <div>
              <MarkIcon mark={seat === starter ? 'X' : 'O'} />
              <input
                value={names[seat]}
                maxLength={14}
                autoComplete="off"
                onFocus={(event) => event.target.select()}
                onChange={(event) => setNames(names.map((n, i) => (i === seat ? event.target.value : n)))}
              />
            </div>
          </label>
        ))}
        {solo && <Choice legend="Dificuldade" name="level" options={LEVELS} value={level} onChange={setLevel} />}
        <Choice
          legend="Quem começa"
          name="starter"
          options={[[0, nameOf(0)], [1, nameOf(1)]] as const}
          value={starter}
          onChange={setStarter}
        />
        <button type="submit" className="button">Jogar</button>
        {timeControl && <p className="setup-clock">Com relógio de {formatControl(timeControl)}</p>}
      </form>
    </main>
  );
}
