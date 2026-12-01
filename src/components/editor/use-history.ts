"use client";

import { useCallback, useReducer } from "react";

const LIMIT = 100;
/** Edits closer than this are merged into one undo step (typing a word = one step). */
const MERGE_WINDOW_MS = 700;

type State<T> = { past: T[]; present: T; future: T[]; lastAt: number; lastKey?: string };

type Action<T> =
  | { type: "set"; fn: (value: T) => T; key?: string; at: number }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; value: T };

export function historyReducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case "set": {
      const next = action.fn(state.present);
      if (Object.is(next, state.present)) return state;
      const merge =
        action.key !== undefined && action.key === state.lastKey && action.at - state.lastAt < MERGE_WINDOW_MS;
      return {
        past: merge ? state.past : [...state.past, state.present].slice(-LIMIT),
        present: next,
        future: [],
        lastAt: action.at,
        lastKey: action.key,
      };
    }
    case "undo": {
      if (!state.past.length) return state;
      const previous = state.past[state.past.length - 1];
      return { past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future], lastAt: 0 };
    }
    case "redo": {
      if (!state.future.length) return state;
      const [next, ...rest] = state.future;
      return { past: [...state.past, state.present], present: next, future: rest, lastAt: 0 };
    }
    case "reset":
      return { past: [], present: action.value, future: [], lastAt: 0 };
  }
}

/**
 * State with undo and redo. `set(fn, key)` with the same `key` in quick
 * succession (typing in one field) collapses into a single undo step; calls
 * without a key (moving, deleting, switching a variant) are always their own step.
 */
export function useHistory<T>(initial: T | (() => T)) {
  const [state, dispatch] = useReducer(historyReducer<T>, undefined, () => ({
    past: [],
    present: typeof initial === "function" ? (initial as () => T)() : initial,
    future: [],
    lastAt: 0,
  }));

  const set = useCallback(
    (fn: (value: T) => T, key?: string) => dispatch({ type: "set", fn, key, at: Date.now() }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  const reset = useCallback((value: T) => dispatch({ type: "reset", value }), []);

  return {
    value: state.present,
    set,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
