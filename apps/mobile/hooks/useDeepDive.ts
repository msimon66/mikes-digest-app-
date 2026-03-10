import { useState, useRef, useCallback } from 'react';
import { ENDPOINTS } from '../constants/api';
import type { Story, ScenarioPlanning, HistoricalParallel } from '../types/digest';

// Caches are stored in refs so callbacks always see the latest value without
// being recreated on every cache update. A parallel state counter
// triggers re-renders so components see fresh cache contents.
export function useDeepDive() {
  const historicalCacheRef = useRef<Record<string, HistoricalParallel[]>>({});
  const scenarioCacheRef = useRef<Record<string, ScenarioPlanning>>({});
  const [, forceUpdate] = useState(0);

  const fetchHistorical = useCallback(async (story: Story): Promise<HistoricalParallel[]> => {
    const cached = historicalCacheRef.current[story.id];
    if (cached) return cached;

    const res = await fetch(ENDPOINTS.deepDive, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'historical', story }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error?.message ?? 'Analysis could not be completed.');
    }

    const result: HistoricalParallel[] = data.historicalComparison;
    historicalCacheRef.current = { ...historicalCacheRef.current, [story.id]: result };
    forceUpdate(n => n + 1);
    return result;
  }, []);

  const fetchScenario = useCallback(async (story: Story): Promise<ScenarioPlanning> => {
    const cached = scenarioCacheRef.current[story.id];
    if (cached) return cached;

    const res = await fetch(ENDPOINTS.deepDive, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'scenario', story }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error?.message ?? 'Analysis could not be completed.');
    }

    const result: ScenarioPlanning = data.scenarioPlanning;
    scenarioCacheRef.current = { ...scenarioCacheRef.current, [story.id]: result };
    forceUpdate(n => n + 1);
    return result;
  }, []);

  return {
    historicalCache: historicalCacheRef.current,
    scenarioCache: scenarioCacheRef.current,
    fetchHistorical,
    fetchScenario,
  };
}
