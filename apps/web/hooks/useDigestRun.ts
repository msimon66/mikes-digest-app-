'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import type { Story, PhilosophicalQuote } from '@daily-digest/lib';

type RunStatus = 'idle' | 'fetching' | 'analyzing' | 'writing' | 'done' | 'error';

export interface StoryError {
  pillar: string;
  index: number;
  error: string;
}

interface DigestRunState {
  status: RunStatus;
  progress: number;
  progressMessage: string;
  stories: Story[];
  storyErrors: StoryError[];
  quote: PhilosophicalQuote | null;
  error: string | null;
}

export function useDigestRun() {
  const [state, setState] = useState<DigestRunState>({
    status: 'idle',
    progress: 0,
    progressMessage: '',
    stories: [],
    storyErrors: [],
    quote: null,
    error: null,
  });

  const eventSourceRef = useRef<EventSource | null>(null);
  // Track last completed-run timestamp for 5-minute debounce (PRD Q6)
  const lastCompletedAtRef = useRef<number>(0);
  const [debounceEndsAt, setDebounceEndsAt] = useState<number | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-clear debounce notice when window expires
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const cancel = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setState(prev => ({
      ...prev,
      status: prev.status === 'done' ? 'done' : 'idle',
    }));
  }, []);

  const run = useCallback(() => {
    // 5-minute debounce — prevent accidental double-runs after a successful digest (PRD Q6)
    const now = Date.now();
    const elapsed = now - lastCompletedAtRef.current;
    if (elapsed < 5 * 60 * 1000) {
      const endsAt = lastCompletedAtRef.current + 5 * 60 * 1000;
      setDebounceEndsAt(endsAt);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => setDebounceEndsAt(null), endsAt - now);
      return;
    }

    setDebounceEndsAt(null);

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    setState({
      status: 'fetching',
      progress: 0,
      progressMessage: 'Starting digest…',
      stories: [],
      storyErrors: [],
      quote: null,
      error: null,
    });

    const es = new EventSource('/api/digest');
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(event.data);
      } catch {
        return;
      }

      const data = parsed as Record<string, unknown>;

      if (data.type === 'status') {
        const stage = data.stage as string;
        const message = data.message as string;
        const progress = data.progress as number;
        let status: RunStatus = 'fetching';
        if (stage === 'analyzing') status = 'analyzing';
        else if (stage === 'writing') status = 'writing';
        else if (stage === 'fetching') status = 'fetching';
        setState(prev => ({ ...prev, status, progress, progressMessage: message }));
      } else if (data.type === 'story_complete') {
        const story = data.story as Story;
        const progress = data.progress as number;
        setState(prev => ({
          ...prev,
          status: 'writing',
          progress,
          progressMessage: `Story ${(data.index as number) + 1} of ${data.total as number} complete…`,
          stories: [...prev.stories, story],
        }));
      } else if (data.type === 'story_error') {
        // Non-fatal partial failure — track per-slot so UI can render ErrorCard
        setState(prev => ({
          ...prev,
          storyErrors: [
            ...prev.storyErrors,
            {
              pillar: data.pillar as string,
              index: data.index as number,
              error: (data.error as string) ?? 'This story could not be loaded.',
            },
          ],
        }));
      } else if (data.type === 'quote_complete') {
        const quote = data.quote as PhilosophicalQuote;
        const progress = data.progress as number;
        setState(prev => ({
          ...prev,
          progress,
          progressMessage: 'Adding philosophical closer…',
          quote,
        }));
      } else if (data.type === 'done') {
        lastCompletedAtRef.current = Date.now();
        setState(prev => ({
          ...prev,
          status: 'done',
          progress: 100,
          progressMessage: 'Digest complete',
        }));
        es.close();
        eventSourceRef.current = null;
      } else if (data.type === 'error') {
        setState(prev => ({
          ...prev,
          status: 'error',
          error: (data.message as string) ?? 'An error occurred.',
        }));
        es.close();
        eventSourceRef.current = null;
      }
    };

    es.onerror = () => {
      setState(prev => ({
        ...prev,
        status: 'error',
        error: 'Connection to digest server lost. Please try again.',
      }));
      es.close();
      eventSourceRef.current = null;
    };
  }, []);

  return {
    status: state.status,
    progress: state.progress,
    progressMessage: state.progressMessage,
    stories: state.stories,
    storyErrors: state.storyErrors,
    quote: state.quote,
    error: state.error,
    debounceEndsAt,
    run,
    cancel,
  };
}
