'use client';
import { useState } from 'react';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import type { Story, ScenarioPlanning, HistoricalParallel } from '@daily-digest/lib';

interface DeepDiveAccordionProps {
  story: Story;
  type: 'historical' | 'scenario';
  fetchHistorical: (story: Story) => Promise<HistoricalParallel[]>;
  fetchScenario: (story: Story) => Promise<ScenarioPlanning>;
  historicalCache: Record<string, HistoricalParallel[]>;
  scenarioCache: Record<string, ScenarioPlanning>;
}

export function DeepDiveAccordion({
  story,
  type,
  fetchHistorical,
  fetchScenario,
  historicalCache,
  scenarioCache,
}: DeepDiveAccordionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  const cachedHistorical = historicalCache[story.id];
  const cachedScenario = scenarioCache[story.id];
  const isCached = type === 'historical' ? !!cachedHistorical : !!cachedScenario;

  const label = type === 'historical' ? 'Historical Context' : 'Scenario Planning';

  // Base UI Accordion passes string | string[] | null to onValueChange
  const handleOpen = async (value: string | string[] | null) => {
    const isOpening = Array.isArray(value)
      ? value.includes('deep-dive')
      : value === 'deep-dive';
    if (!isOpening || isCached || hasTriggered) return;

    setHasTriggered(true);
    setIsLoading(true);
    setError(null);

    try {
      if (type === 'historical') {
        await fetchHistorical(story);
      } else {
        await fetchScenario(story);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis could not be completed. Tap to try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setHasTriggered(true);
    setIsLoading(true);
    setError(null);

    try {
      if (type === 'historical') {
        await fetchHistorical(story);
      } else {
        await fetchScenario(story);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis could not be completed. Tap to try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Accordion onValueChange={handleOpen}>
      <AccordionItem value="deep-dive" className="border border-gray-100 rounded-xl px-4">
        <AccordionTrigger className="text-sm font-semibold py-3" style={{ color: '#1A3A5C' }}>
          {label}
        </AccordionTrigger>
        <AccordionContent>
          {isLoading && (
            <div className="flex items-center gap-2 py-4 text-sm text-gray-500">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating analysis…
            </div>
          )}

          {error && (
            <div className="py-3 space-y-2">
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={handleRetry}
                className="text-xs font-semibold underline"
                style={{ color: '#1A3A5C' }}
              >
                Try again
              </button>
            </div>
          )}

          {!isLoading && !error && type === 'historical' && cachedHistorical && (
            <div className="space-y-4 pb-3">
              {cachedHistorical.map((parallel, i) => (
                <div key={i}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                    {parallel.title}
                  </p>
                  <p className="text-sm leading-relaxed text-gray-700">{parallel.body}</p>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && type === 'scenario' && cachedScenario && (
            <div className="space-y-4 pb-3">
              <div className="rounded-lg p-3 space-y-1" style={{ backgroundColor: '#F0FDF4' }}>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#16A34A' }}>
                  Best Case
                </p>
                <p className="text-sm leading-relaxed text-gray-700">{cachedScenario.bestCase}</p>
              </div>
              <div className="rounded-lg p-3 space-y-1 bg-gray-50">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Most Likely
                </p>
                <p className="text-sm leading-relaxed text-gray-700">{cachedScenario.mostLikely}</p>
              </div>
              <div className="rounded-lg p-3 space-y-1" style={{ backgroundColor: '#FEF2F2' }}>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#DC2626' }}>
                  Worst Case
                </p>
                <p className="text-sm leading-relaxed text-gray-700">{cachedScenario.worstCase}</p>
              </div>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
