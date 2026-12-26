import { expect, it } from 'vitest';
import { hard, medium, series } from './testPlayers';

it('difícil supera o médio', () => {
  expect(series(hard, medium, 20)).toBeGreaterThan(0.5);
}, 120_000);
