'use client';
import { useState, useCallback, useRef } from 'react';
import type { Story } from '@daily-digest/lib';

interface SearchState {
  results: Story[];
  isLoading: boolean;
  error: string | null;
}

export function useSearch() {
  const [state, setState] = useState<SearchState>({
    results: [],
    isLoading: false,
    error: null,
  });

  const lastQueryRef = useRef<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) return;

    // Cancel any in-flight search before starting a new one
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    lastQueryRef.current = query.trim();
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        const message = data?.error?.message ?? 'Search failed. Please try again.';
        setState(prev => ({ ...prev, isLoading: false, error: message }));
        return;
      }

      const story: Story = data.story;
      setState(prev => ({
        results: [story, ...prev.results],
        isLoading: false,
        error: null,
      }));
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return; // cancelled — no error shown
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Search failed. Please check your connection and try again.',
      }));
    }
  }, []);

  const retry = useCallback(() => {
    if (lastQueryRef.current) search(lastQueryRef.current);
  }, [search]);

  return {
    results: state.results,
    isLoading: state.isLoading,
    error: state.error,
    search,
    retry,
  };
}
