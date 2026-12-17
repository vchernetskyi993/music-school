import { expect, test } from 'vitest';

import { CounterAction, counterReducer, initialCounter } from './counter';

const run = (...actions: CounterAction[]) => actions.reduce(counterReducer, initialCounter);

test('initializes counter correctly', () => {
  expect(initialCounter).toEqual({ count: 0, paused: true });
});

test('increments counter', () => {
  expect(run('start', 'increment').count).toBe(1);
});

test('does not increment counter when paused', () => {
  expect(run('increment').count).toBe(0);
});

test('resets counter', () => {
  expect(run('start', 'increment', 'reset').count).toBe(0);
});

test('pauses counter with stored state', () => {
  expect(run('start', 'increment', 'pause')).toEqual({ count: 1, paused: true });
});

test('resets counter when paused', () => {
  expect(run('start', 'increment', 'pause', 'reset')).toEqual({ count: 0, paused: true });
});
