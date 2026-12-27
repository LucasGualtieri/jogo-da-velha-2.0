import type { Mark } from '../game/types';

/** Notação do xadrez: 5+3 são 5 minutos por jogador, mais 3 segundos a cada jogada. */
export interface TimeControl {
  minutes: number;
  increment: number;
}

export interface Clock {
  /** Tempo de cada um no último toque do relógio. */
  readonly remaining: Readonly<Record<Mark, number>>;
  /** Quando o tempo de quem joga começou a correr; null antes da primeira jogada. */
  readonly since: number | null;
}

export const PRESETS: readonly { name: string; controls: readonly TimeControl[] }[] = [
  { name: 'Bullet', controls: [{ minutes: 1, increment: 0 }, { minutes: 1, increment: 1 }, { minutes: 2, increment: 1 }] },
  { name: 'Blitz', controls: [{ minutes: 3, increment: 2 }, { minutes: 5, increment: 0 }, { minutes: 5, increment: 3 }] },
  { name: 'Rápido', controls: [{ minutes: 10, increment: 0 }, { minutes: 10, increment: 5 }, { minutes: 15, increment: 10 }] },
  { name: 'Clássico', controls: [{ minutes: 30, increment: 0 }, { minutes: 30, increment: 20 }, { minutes: 90, increment: 30 }] },
];

export const formatControl = ({ minutes, increment }: TimeControl) => `${minutes}+${increment}`;

export function createClock({ minutes }: TimeControl): Clock {
  const ms = minutes * 60_000;
  return { remaining: { X: ms, O: ms }, since: null };
}

export function timeLeft(clock: Clock, mark: Mark, turn: Mark, now: number): number {
  const spent = mark === turn && clock.since !== null ? now - clock.since : 0;
  return Math.max(0, clock.remaining[mark] - spent);
}

/** Quem jogou aperta o relógio. A primeira jogada da partida só dá a largada. */
export function press(clock: Clock, mover: Mark, { increment }: TimeControl, now: number): Clock {
  if (clock.since === null) return { ...clock, since: now };
  const left = timeLeft(clock, mover, mover, now) + increment * 1000;
  return { remaining: { ...clock.remaining, [mover]: left }, since: now };
}

/** 5:00, 1:30:00 e, nos últimos 10 segundos, 0:09.4. Só mostra zero quando acabou. */
export function formatTime(ms: number): string {
  if (ms <= 10_000) return `0:${(Math.ceil(ms / 100) / 10).toFixed(1).padStart(4, '0')}`;
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = String(total % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}
