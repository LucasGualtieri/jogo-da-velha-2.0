import { useState } from 'react';
import type { TimeControl } from './match/clock';
import type { MatchConfig } from './match/rival';
import { Match } from './screens/Match';
import { Menu } from './screens/Menu';
import { Setup, type Mode } from './screens/Setup';

type Screen =
  | { name: 'menu' }
  | { name: 'setup'; mode: Mode }
  | { name: 'match'; config: MatchConfig; round: number };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [timeControl, setTimeControl] = useState<TimeControl | null>(null);
  const goToMenu = () => setScreen({ name: 'menu' });

  if (screen.name === 'menu') {
    return (
      <Menu
        timeControl={timeControl}
        onTimeControl={setTimeControl}
        onChoose={(mode) => setScreen({ name: 'setup', mode })}
      />
    );
  }
  if (screen.name === 'setup') {
    return (
      <Setup
        mode={screen.mode}
        timeControl={timeControl}
        onBack={goToMenu}
        onStart={(config) => setScreen({ name: 'match', config, round: 0 })}
      />
    );
  }

  const { config, round } = screen;
  return (
    <Match
      key={round}
      config={config}
      onMenu={goToMenu}
      onRematch={() =>
        setScreen({ name: 'match', round: round + 1, config: { ...config, starter: config.starter === 0 ? 1 : 0 } })
      }
    />
  );
}
