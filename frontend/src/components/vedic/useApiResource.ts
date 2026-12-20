import { useCallback, useEffect, useRef, useState } from 'react';

interface ResourceState<T> {
  data: T | null;
  error: unknown;
  loading: boolean;
}

/**
 * Runs `load` whenever `key` changes (and `enabled` is true), ignoring
 * responses that arrive after the key has moved on. `key` should change
 * whenever the inputs to `load` change.
 */
export function useApiResource<T>(key: string, load: () => Promise<T>, enabled = true) {
  const [state, setState] = useState<ResourceState<T>>({ data: null, error: null, loading: false });
  const loadRef = useRef(load);
  loadRef.current = load;
  const latest = useRef('');

  const run = useCallback(async (k: string) => {
    latest.current = k;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loadRef.current();
      if (latest.current === k) setState({ data, error: null, loading: false });
    } catch (error) {
      if (latest.current === k) setState({ data: null, error, loading: false });
    }
  }, []);

  useEffect(() => {
    if (enabled) run(key);
  }, [key, enabled, run]);

  return { ...state, reload: () => run(key) };
}

/**
 * Runs `action` on demand (form submits), keeping only the latest result.
 */
export function useApiAction<A extends unknown[], T>(action: (...args: A) => Promise<T>) {
  const [state, setState] = useState<ResourceState<T>>({ data: null, error: null, loading: false });
  const counter = useRef(0);
  const run = useCallback(
    async (...args: A) => {
      const id = ++counter.current;
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const data = await action(...args);
        if (id === counter.current) setState({ data, error: null, loading: false });
      } catch (error) {
        if (id === counter.current) setState({ data: null, error, loading: false });
      }
    },
    [action],
  );
  return { ...state, run };
}
