import { describe, expect, it } from 'vitest';
import { createClock, formatTime, press, timeLeft } from './clock';

const blitz = { minutes: 5, increment: 3 };

describe('relógio', () => {
  it('fica parado até a primeira jogada, que não gasta nem ganha tempo', () => {
    const clock = createClock(blitz);
    expect(timeLeft(clock, 'X', 'X', 999_999)).toBe(300_000);
    expect(press(clock, 'X', blitz, 50_000)).toEqual({ remaining: { X: 300_000, O: 300_000 }, since: 50_000 });
  });

  it('desconta só de quem joga e soma o incremento ao jogar', () => {
    const running = press(createClock(blitz), 'X', blitz, 0);
    expect(timeLeft(running, 'O', 'O', 10_000)).toBe(290_000);
    expect(timeLeft(running, 'X', 'O', 10_000)).toBe(300_000);
    const next = press(running, 'O', blitz, 10_000);
    expect(next.remaining).toEqual({ X: 300_000, O: 293_000 });
    expect(timeLeft(next, 'X', 'X', 14_000)).toBe(296_000);
  });

  it('nunca fica negativo', () => {
    expect(timeLeft(press(createClock(blitz), 'X', blitz, 0), 'O', 'O', 9e9)).toBe(0);
  });

  it.each([
    [300_000, '5:00'], [299_999, '5:00'], [299_000, '4:59'], [5_400_000, '1:30:00'],
    [10_001, '0:11'], [10_000, '0:10.0'], [9_350, '0:09.4'], [1, '0:00.1'], [0, '0:00.0'],
  ])('formata %i ms como %s', (ms, text) => expect(formatTime(ms)).toBe(text));
});
