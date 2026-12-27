import { formatControl, PRESETS, type TimeControl } from '../match/clock';
import { Dialog } from './Dialog';

interface Props {
  value: TimeControl;
  onChange: (value: TimeControl) => void;
  onClose: () => void;
}

const upTo = (n: number, from: number) => Array.from({ length: n - from + 1 }, (_, i) => from + i);
const MINUTES = [...upTo(20, 1), 25, 30, 45, 60, 90, 120, 180];
const INCREMENTS = [...upTo(20, 0), 25, 30, 45, 60];

function Slider({ label, unit, steps, value, onChange }: {
  label: string;
  unit: string;
  steps: number[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="slider">
      <span>{label} <b>{value} {unit}</b></span>
      <input
        type="range"
        min={0}
        max={steps.length - 1}
        value={steps.indexOf(value)}
        aria-valuetext={`${value} ${unit}`}
        onChange={(event) => onChange(steps[Number(event.target.value)])}
      />
    </label>
  );
}

export function ClockDialog({ value, onChange, onClose }: Props) {
  const option = (label: string, checked: boolean, onSelect: () => void) => (
    <label key={label}>
      <input type="radio" name="clock" checked={checked} onChange={onSelect} />
      <span>{label}</span>
    </label>
  );

  return (
    <Dialog className="clock-dialog" label="Ajustar tempo" onClose={onClose}>
      <h2>Ajustar tempo</h2>
      <div className="choice">
        {PRESETS.map(({ name, controls }) => (
          <div key={name} role="group" aria-label={name}>
            <b>{name}</b>
            {controls.map((control) =>
              option(
                formatControl(control),
                value.minutes === control.minutes && value.increment === control.increment,
                () => onChange(control),
              ),
            )}
          </div>
        ))}
      </div>
      <div className="sliders">
        <Slider label="Tempo de cada um" unit="min" steps={MINUTES} value={value.minutes} onChange={(minutes) => onChange({ ...value, minutes })} />
        <Slider label="Acréscimo por jogada" unit="s" steps={INCREMENTS} value={value.increment} onChange={(increment) => onChange({ ...value, increment })} />
      </div>
      <button type="button" className="button" onClick={onClose}>Pronto</button>
    </Dialog>
  );
}
