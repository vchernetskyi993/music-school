import { useReducer } from 'react';

export interface ICounter {
  count: number;
  increment: () => void;
  paused: boolean;
  pause: () => void;
  start: () => void;
  reset: () => void;
}

export type CounterState = { count: number; paused: boolean };
export type CounterAction = 'increment' | 'pause' | 'start' | 'reset';

export const initialCounter: CounterState = { count: 0, paused: true };

export function counterReducer(state: CounterState, action: CounterAction): CounterState {
  switch (action) {
    case 'increment':
      return state.paused ? state : { ...state, count: state.count + 1 };
    case 'pause':
      return { ...state, paused: true };
    case 'start':
      return { ...state, paused: false };
    case 'reset':
      return { ...state, count: 0 };
  }
}

export function useCounter(): ICounter {
  const [state, dispatch] = useReducer(counterReducer, initialCounter);
  return {
    ...state,
    increment: () => dispatch('increment'),
    pause: () => dispatch('pause'),
    start: () => dispatch('start'),
    reset: () => dispatch('reset'),
  };
}
