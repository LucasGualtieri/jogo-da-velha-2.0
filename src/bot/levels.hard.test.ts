import { expect, it } from 'vitest';
import { easy, hard, random, series } from './testPlayers';

it('difícil sempre vence o aleatório', () => {
  expect(series(hard, random, 10)).toBe(1);
}, 120_000);

it('difícil supera o fácil', () => {
  expect(series(hard, easy, 10)).toBeGreaterThan(0.8);
}, 120_000);
