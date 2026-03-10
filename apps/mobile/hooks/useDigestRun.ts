import { useState, useCallback, useRef } from 'react';
import { ENDPOINTS } from '../constants/api';
import type { DigestResult, Story, PhilosophicalQuote } from '../types/digest';

type RunStatus = 'idle' | 'loading' | 'done' | 'error';

export function useDigestRun() {
  const [status, setStatus] = useState<RunStatus>('idle');
  const [stories, setStories] = useState<Story[]>([]);
  const [quote, setQuote] = useState<PhilosophicalQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastCompletedAtRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async () => {
    // 5-minute debounce
    const now = Date.now();
    if (now - lastCompletedAtRef.current < 5 * 60 * 1000 && status === 'done') return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setStories([]);
    setQuote(null);
    setError(null);

    try {
      const res = await fetch(ENDPOINTS.digestSync, { signal: controller.signal });
      const data = await res.json();

      if (!res.ok) {
        setStatus('error');
        setError(data?.error?.message ?? 'Could not generate digest.');
        return;
      }

      const result = data as DigestResult;
      setStories(result.stories);
      setQuote(result.quote);
      setStatus('done');
      lastCompletedAtRef.current = Date.now();
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setStatus('error');
      setError('Could not load digest. Check your connection.');
    }
  }, [status]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setStatus('idle');
  }, []);

  return { status, stories, quote, error, run, cancel };
}
