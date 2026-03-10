'use client';
import type { Story, ScenarioPlanning, HistoricalParallel } from '@daily-digest/lib';
import { PerspectiveCards } from './PerspectiveCards';
import { DeepDiveAccordion } from './DeepDiveAccordion';

interface StoryCardProps {
  story: Story;
  pillarLabel: string;
  storyNumber: number;
  onPin: (story: Story) => void;
  isPinned: boolean;
  fetchHistorical: (story: Story) => Promise<HistoricalParallel[]>;
  fetchScenario: (story: Story) => Promise<ScenarioPlanning>;
  historicalCache: Record<string, HistoricalParallel[]>;
  scenarioCache: Record<string, ScenarioPlanning>;
  isSearchResult?: boolean;
}

export function StoryCard({
  story,
  pillarLabel,
  storyNumber,
  onPin,
  isPinned,
  fetchHistorical,
  fetchScenario,
  historicalCache,
  scenarioCache,
  isSearchResult = false,
}: StoryCardProps) {
  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
      {/* Search result badge */}
      {isSearchResult && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search Result
        </div>
      )}

      {/* Pillar badge + story number */}
      <div className="flex items-center justify-between">
        <span
          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide text-white"
          style={{ backgroundColor: '#1A3A5C' }}
        >
          {pillarLabel}
        </span>
        <span className="text-xs font-medium text-gray-400">#{storyNumber}</span>
      </div>

      {/* Headline */}
      <h2 className="font-serif text-2xl font-bold leading-tight" style={{ color: '#1A3A5C', fontFamily: "'Playfair Display', serif" }}>
        {story.headline}
      </h2>

      {/* Sources row */}
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {story.sources.map((source, i) => (
          <a
            key={i}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-400 hover:text-gray-600 hover:underline transition-colors"
          >
            {source.source}
          </a>
        ))}
      </div>

      {/* Key bullets */}
      <ul className="space-y-2">
        {story.bullets.map((bullet, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-700 leading-relaxed">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: '#1A3A5C' }} />
            {bullet}
          </li>
        ))}
      </ul>

      {/* Summary */}
      <p className="text-sm leading-relaxed text-gray-600">{story.summary}</p>

      {/* Perspective cards */}
      <PerspectiveCards
        leftPerspective={story.leftPerspective}
        rightPerspective={story.rightPerspective}
      />

      {/* Deep dive accordions */}
      <div className="space-y-2">
        <DeepDiveAccordion
          story={story}
          type="historical"
          fetchHistorical={fetchHistorical}
          fetchScenario={fetchScenario}
          historicalCache={historicalCache}
          scenarioCache={scenarioCache}
        />
        <DeepDiveAccordion
          story={story}
          type="scenario"
          fetchHistorical={fetchHistorical}
          fetchScenario={fetchScenario}
          historicalCache={historicalCache}
          scenarioCache={scenarioCache}
        />
      </div>

      {/* Chat pin button */}
      <div className="pt-1 border-t border-gray-100">
        <button
          onClick={() => onPin(story)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
          style={{
            color: isPinned ? 'white' : '#1A3A5C',
            backgroundColor: isPinned ? '#1A3A5C' : 'transparent',
            border: `1px solid ${isPinned ? '#1A3A5C' : '#d1d5db'}`,
          }}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {isPinned ? 'Chatting about this story' : 'Chat about this story'}
        </button>
      </div>
    </article>
  );
}
