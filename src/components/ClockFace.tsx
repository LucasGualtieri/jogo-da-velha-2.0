import { useEffect, useState } from 'react';
import type { Mark } from '../game/types';
import { formatTime, timeLeft, type Clock } from '../match/clock';

const LOW_MS = 10_000;

export function ClockFace({ clock, mark, turn, name }: { clock: Clock; mark: Mark; turn: Mark; name: string }) {
  const [, tick] = useState(0);
  const running = clock.since !== null && mark === turn;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick((n) => n + 1), 100);
    return () => clearInterval(timer);
  }, [running]);

  const left = timeLeft(clock, mark, turn, Date.now());
  return (
    <time className={`clock ${left <= LOW_MS ? 'is-low' : ''}`} role="timer" aria-label={`Tempo de ${name}`}>
      {formatTime(left)}
    </time>
  );
}
