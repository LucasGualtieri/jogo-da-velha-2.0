import { expect, it } from 'vitest';
import { easy, medium, random, series } from './testPlayers';

it('fácil supera o aleatório', () => {
  expect(series(easy, random, 40)).toBeGreaterThan(0.6);
}, 120_000);

it('médio supera o fácil', () => {
  expect(series(medium, easy, 30)).toBeGreaterThan(0.6);
}, 120_000);
