import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDigestRun } from '../hooks/useDigestRun';
import { useSearch } from '../hooks/useSearch';
import { useChat } from '../hooks/useChat';
import { useDeepDive } from '../hooks/useDeepDive';
import { StoryCard } from '../components/digest/StoryCard';
import { SkeletonCard } from '../components/digest/SkeletonCard';
import { PhilosophicalCloser } from '../components/digest/PhilosophicalCloser';
import { SearchBar } from '../components/search/SearchBar';
import { ChatModal } from '../components/chat/ChatModal';
import { ErrorCard } from '../components/error/ErrorCard';
import type { Story } from '../types/digest';

const PILLAR_ORDER = ['geopolitical', 'us-politics', 'tech-economy'] as const;

const PILLAR_LABELS: Record<string, string> = {
  geopolitical: 'Geopolitical Events',
  'us-politics': 'U.S. Politics',
  'tech-economy': 'Technology & Science',
};

function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const { status, stories, quote, error: digestError, run, cancel } = useDigestRun();
  const { results: searchResults, isLoading: searchLoading, error: searchError, search, retry: retrySearch } = useSearch();
  const { messages, isLoading: chatLoading, error: chatError, pinnedStory, send, pin, unpin } = useChat();
  const { historicalCache, scenarioCache, fetchHistorical, fetchScenario } = useDeepDive();

  const isLoading = status === 'loading';
  const isDone = status === 'done';

  // Group stories by pillar in the specified order
  const storiesByPillar = PILLAR_ORDER.map(pillar => ({
    pillar,
    label: PILLAR_LABELS[pillar],
    stories: stories.filter(s => s.pillar === pillar),
  })).filter(g => g.stories.length > 0);

  // Global story number counter
  let storyCounter = 0;

  const handlePin = (story: Story) => {
    pin(story);
    setIsChatOpen(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF7' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAFAF7" />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 100 + insets.bottom,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={{ paddingTop: 20, paddingBottom: 24 }}>
            <Text
              style={{
                fontSize: 28,
                fontWeight: '800',
                color: '#1A3A5C',
                marginBottom: 4,
              }}
            >
              Mike's Daily Digest
            </Text>
            <Text style={{ fontSize: 13, color: '#9CA3AF' }}>{todayLabel()}</Text>
          </View>

          {/* Search bar */}
          <View style={{ marginBottom: 16 }}>
            <SearchBar onSearch={search} isLoading={searchLoading} />
          </View>

          {/* Search error */}
          {searchError && (
            <ErrorCard message={searchError} onRetry={retrySearch} />
          )}

          {/* Search results */}
          {searchResults.length > 0 && (
            <View style={{ marginBottom: 8 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  color: '#9CA3AF',
                  marginBottom: 12,
                }}
              >
                Search Results
              </Text>
              {searchResults.map((story, i) => (
                <StoryCard
                  key={`search-${story.id}-${i}`}
                  story={story}
                  pillarLabel={PILLAR_LABELS[story.pillar] ?? story.pillar}
                  storyNumber={0}
                  onPin={handlePin}
                  isPinned={pinnedStory?.id === story.id}
                  fetchHistorical={fetchHistorical}
                  fetchScenario={fetchScenario}
                  historicalCache={historicalCache}
                  scenarioCache={scenarioCache}
                  isSearchResult
                />
              ))}
            </View>
          )}

          {/* Run button */}
          <TouchableOpacity
            onPress={isLoading ? cancel : run}
            activeOpacity={0.85}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              paddingVertical: 16,
              borderRadius: 14,
              backgroundColor: isLoading ? '#374151' : '#1A3A5C',
              marginBottom: 28,
              shadowColor: '#1A3A5C',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            {isLoading ? (
              <>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>
                  Generating…  Tap to cancel
                </Text>
              </>
            ) : (
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>
                {isDone ? '↺  Refresh Digest' : '▶  Run Today\'s Digest'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Digest error */}
          {digestError && status === 'error' && (
            <ErrorCard message={digestError} onRetry={run} />
          )}

          {/* Skeleton loading cards */}
          {isLoading && (
            <View>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </View>
          )}

          {/* Stories grouped by pillar */}
          {isDone && storiesByPillar.map(group => (
            <View key={group.pillar} style={{ marginBottom: 24 }}>
              {/* Pillar section header */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 16,
                  paddingBottom: 10,
                  borderBottomWidth: 2,
                  borderBottomColor: '#1A3A5C',
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '800',
                    color: '#1A3A5C',
                    flex: 1,
                  }}
                >
                  {group.label}
                </Text>
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 10,
                    backgroundColor: '#EEF3FB',
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#1A3A5C' }}>
                    {group.stories.length}
                  </Text>
                </View>
              </View>

              {group.stories.map(story => {
                storyCounter += 1;
                return (
                  <StoryCard
                    key={story.id}
                    story={story}
                    pillarLabel={group.label}
                    storyNumber={storyCounter}
                    onPin={handlePin}
                    isPinned={pinnedStory?.id === story.id}
                    fetchHistorical={fetchHistorical}
                    fetchScenario={fetchScenario}
                    historicalCache={historicalCache}
                    scenarioCache={scenarioCache}
                  />
                );
              })}
            </View>
          ))}

          {/* Philosophical closer */}
          {isDone && quote && (
            <PhilosophicalCloser quote={quote} />
          )}

          {/* Empty state */}
          {status === 'idle' && searchResults.length === 0 && (
            <View style={{ alignItems: 'center', paddingVertical: 48 }}>
              <Text style={{ fontSize: 40, marginBottom: 16 }}>📰</Text>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: '#1A3A5C',
                  marginBottom: 8,
                  textAlign: 'center',
                }}
              >
                Ready for your briefing?
              </Text>
              <Text style={{ fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 20, maxWidth: 260 }}>
                Tap "Run Today's Digest" above to generate your personalized news briefing.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Fixed bottom chat bar */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 12,
          paddingTop: 12,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <TouchableOpacity
          onPress={() => setIsChatOpen(true)}
          activeOpacity={0.8}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#E5E7EB',
            backgroundColor: '#FAFAF7',
          }}
        >
          <Text style={{ fontSize: 16 }}>💬</Text>
          <Text style={{ flex: 1, fontSize: 13, color: '#9CA3AF' }}>
            Ask about today's stories…
          </Text>
          {messages.length > 0 && (
            <View
              style={{
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 10,
                backgroundColor: '#1A3A5C',
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>
                {messages.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Chat modal */}
      <ChatModal
        isVisible={isChatOpen}
        messages={messages}
        isLoading={chatLoading}
        error={chatError}
        pinnedStory={pinnedStory}
        stories={stories}
        onSend={send}
        onUnpin={unpin}
        onClose={() => setIsChatOpen(false)}
      />
    </View>
  );
}
