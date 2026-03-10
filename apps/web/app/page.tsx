'use client';
import { useState } from 'react';
import type { Story } from '@daily-digest/lib';
import { useDigestRun } from '@/hooks/useDigestRun';
import { useSearch } from '@/hooks/useSearch';
import { useChat } from '@/hooks/useChat';
import { useDeepDive } from '@/hooks/useDeepDive';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { RunButton } from '@/components/digest/RunButton';
import { ProgressBar } from '@/components/digest/ProgressBar';
import { SkeletonCard } from '@/components/digest/SkeletonCard';
import { StoryCard } from '@/components/digest/StoryCard';
import { PillarHeader } from '@/components/digest/PillarHeader';
import { PhilosophicalCloser } from '@/components/digest/PhilosophicalCloser';
import { SearchBar } from '@/components/search/SearchBar';
import { SearchResultCard } from '@/components/search/SearchResultCard';
import { ChatBar } from '@/components/chat/ChatBar';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { OfflineState } from '@/components/error/OfflineState';
import { ErrorBanner } from '@/components/error/ErrorBanner';
import { ErrorCard } from '@/components/error/ErrorCard';
import { EmptyStateCard } from '@/components/error/EmptyStateCard';

const PILLAR_LABELS: Record<string, string> = {
  geopolitical: 'Geopolitical Events',
  'us-politics': 'U.S. Politics',
  'tech-economy': 'Technology & Economy',
};

const PILLAR_ORDER = ['geopolitical', 'us-politics', 'tech-economy'] as const;
const EXPECTED_STORIES_PER_PILLAR = 2;
const TOTAL_EXPECTED = PILLAR_ORDER.length * EXPECTED_STORIES_PER_PILLAR;

export default function Home() {
  const isOnline = useOnlineStatus();
  const digestRun = useDigestRun();
  const search = useSearch();
  const chat = useChat();
  const deepDive = useDeepDive();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Group story-level errors by pillar for slot-aware rendering
  const storyErrorsByPillar: Record<string, string[]> = {};
  for (const se of digestRun.storyErrors) {
    if (!storyErrorsByPillar[se.pillar]) storyErrorsByPillar[se.pillar] = [];
    storyErrorsByPillar[se.pillar].push(se.error);
  }

  if (!isOnline) return <OfflineState />;

  const isRunning =
    digestRun.status === 'fetching' ||
    digestRun.status === 'analyzing' ||
    digestRun.status === 'writing';

  const showSkeletons = isRunning;
  const skeletonCount = Math.max(0, TOTAL_EXPECTED - digestRun.stories.length);

  // Group arrived stories by pillar
  const storiesByPillar: Record<string, Story[]> = {
    geopolitical: [],
    'us-politics': [],
    'tech-economy': [],
  };
  for (const story of digestRun.stories) {
    if (storiesByPillar[story.pillar]) {
      storiesByPillar[story.pillar].push(story);
    } else {
      storiesByPillar[story.pillar] = [story];
    }
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handlePin = (story: Story) => {
    chat.pin(story);
    setIsChatOpen(true);
  };

  const handleChatSend = (content: string) => {
    const allStories = [...search.results, ...digestRun.stories];
    chat.send(content, allStories);
    if (!isChatOpen) {
      setUnreadCount(prev => prev + 1);
    }
  };

  const handleChatToggle = () => {
    setIsChatOpen(prev => !prev);
    if (!isChatOpen) {
      setUnreadCount(0);
    }
  };

  // Global story counter for numbering
  let storyCounter = 0;

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: '#FAFAF7' }}>
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <header className="space-y-1">
          <h1
            className="text-4xl font-bold leading-tight"
            style={{ fontFamily: "'Playfair Display', serif", color: '#1A3A5C' }}
          >
            Mike&#39;s Daily Digest
          </h1>
          <p className="text-sm text-gray-500">{today}</p>
        </header>

        {/* Search bar */}
        <SearchBar onSearch={search.search} isLoading={search.isLoading} />

        {/* Search error — no results or fetch/AI failure */}
        {search.error && (
          <ErrorCard message={search.error} onRetry={search.retry} />
        )}

        {/* Search results (newest on top) */}
        {search.results.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">Search Results</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            {search.results.map((story, i) => (
              <SearchResultCard
                key={story.id}
                story={story}
                storyNumber={i + 1}
                onPin={handlePin}
                isPinned={chat.pinnedStory?.id === story.id}
                fetchHistorical={deepDive.fetchHistorical}
                fetchScenario={deepDive.fetchScenario}
                historicalCache={deepDive.historicalCache}
                scenarioCache={deepDive.scenarioCache}
              />
            ))}
          </div>
        )}

        {/* Run controls */}
        <div className="flex flex-col gap-3">
          <RunButton
            status={digestRun.status}
            onRun={digestRun.run}
            onCancel={digestRun.cancel}
          />
          {digestRun.debounceEndsAt && Date.now() < digestRun.debounceEndsAt && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Digest was just generated.{' '}
              Try again in ~{Math.ceil((digestRun.debounceEndsAt - Date.now()) / 60_000)} min.
            </p>
          )}
          <ProgressBar
            progress={digestRun.progress}
            message={digestRun.progressMessage}
            stage={digestRun.status}
          />
        </div>

        {/* Digest generation failure — full banner with retry */}
        {digestRun.status === 'error' && digestRun.error && (
          <ErrorBanner message={digestRun.error} onRetry={digestRun.run} />
        )}

        {/* Digest body */}
        {digestRun.status === 'idle' && digestRun.stories.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#EEF3FB' }}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#1A3A5C' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <p className="text-sm text-gray-500 text-center">
              Tap <strong>Run Today&#39;s Digest</strong> to generate your personalized news digest
            </p>
          </div>
        )}

        {/* Stories grouped by pillar + skeletons */}
        {(digestRun.stories.length > 0 || showSkeletons) && (
          <div className="space-y-6">
            {PILLAR_ORDER.map(pillar => {
              const pillarStories = storiesByPillar[pillar] ?? [];
              const pillarLabel = PILLAR_LABELS[pillar];

              // Skeletons to show for this pillar
              const expectedForPillar = EXPECTED_STORIES_PER_PILLAR;
              const arrivedForPillar = pillarStories.length;
              const pillarSkeletons = showSkeletons
                ? Math.max(0, expectedForPillar - arrivedForPillar)
                : 0;

              if (pillarStories.length === 0 && pillarSkeletons === 0) return null;

              return (
                <section key={pillar} className="space-y-4">
                  <PillarHeader pillar={pillar} label={pillarLabel} />

                  {pillarStories.map(story => {
                    storyCounter++;
                    const num = storyCounter;
                    return (
                      <StoryCard
                        key={story.id}
                        story={story}
                        pillarLabel={pillarLabel}
                        storyNumber={num}
                        onPin={handlePin}
                        isPinned={chat.pinnedStory?.id === story.id}
                        fetchHistorical={deepDive.fetchHistorical}
                        fetchScenario={deepDive.fetchScenario}
                        historicalCache={deepDive.historicalCache}
                        scenarioCache={deepDive.scenarioCache}
                      />
                    );
                  })}

                  {/* Loading skeletons for in-flight stories */}
                  {Array.from({ length: pillarSkeletons }).map((_, i) => (
                    <SkeletonCard key={`skeleton-${pillar}-${i}`} />
                  ))}

                  {/* Error slots — partial failure (PRD 4.4) */}
                  {digestRun.status === 'done' &&
                    (storyErrorsByPillar[pillar] ?? []).map((errMsg, i) => (
                      <ErrorCard
                        key={`err-${pillar}-${i}`}
                        message="This story could not be loaded."
                        pillar={pillarLabel}
                        onRetry={digestRun.run}
                      />
                    ))}

                  {/* Empty state slots — no stories found for pillar (PRD 4.4) */}
                  {digestRun.status === 'done' &&
                    pillarStories.length === 0 &&
                    (storyErrorsByPillar[pillar] ?? []).length === 0 && (
                      <EmptyStateCard pillarName={pillarLabel} />
                    )}
                </section>
              );
            })}

            {/* Extra skeletons if stories arrive for unexpected pillars */}
            {showSkeletons && skeletonCount > 0 && digestRun.stories.length === 0 && (
              <section className="space-y-4">
                <PillarHeader pillar="geopolitical" label="Loading stories…" />
                {Array.from({ length: TOTAL_EXPECTED }).map((_, i) => (
                  <SkeletonCard key={`init-skeleton-${i}`} />
                ))}
              </section>
            )}
          </div>
        )}

        {/* Philosophical closer */}
        {digestRun.quote && (
          <PhilosophicalCloser quote={digestRun.quote} />
        )}
      </div>

      {/* Fixed chat UI */}
      <ChatBar
        isOpen={isChatOpen}
        onToggle={handleChatToggle}
        pinnedStory={chat.pinnedStory}
        unreadCount={unreadCount}
      />
      <ChatPanel
        isOpen={isChatOpen}
        messages={chat.messages}
        isLoading={chat.isLoading}
        error={chat.error}
        pinnedStory={chat.pinnedStory}
        onSend={handleChatSend}
        onUnpin={chat.unpin}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
}
