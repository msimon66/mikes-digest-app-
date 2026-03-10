import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { Story, ScenarioPlanning } from '../../types/digest';
import { PerspectiveCards } from './PerspectiveCards';
import { DeepDiveSection } from './DeepDiveSection';

interface StoryCardProps {
  story: Story;
  pillarLabel: string;
  storyNumber: number;
  onPin: (story: Story) => void;
  isPinned: boolean;
  fetchHistorical: (story: Story) => Promise<string>;
  fetchScenario: (story: Story) => Promise<ScenarioPlanning>;
  historicalCache: Record<string, string>;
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
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      {/* Search result badge */}
      {isSearchResult && (
        <View
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 20,
            backgroundColor: '#FFFBEB',
            borderWidth: 1,
            borderColor: '#FDE68A',
            marginBottom: 12,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#92400E' }}>Search Result</Text>
        </View>
      )}

      {/* Pillar badge + story number */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 20,
            backgroundColor: '#1A3A5C',
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: 0.8,
              color: '#FFFFFF',
            }}
          >
            {pillarLabel}
          </Text>
        </View>
        <Text style={{ fontSize: 12, fontWeight: '500', color: '#9CA3AF' }}>#{storyNumber}</Text>
      </View>

      {/* Headline */}
      <Text
        style={{
          fontSize: 20,
          fontWeight: '800',
          lineHeight: 26,
          color: '#1A3A5C',
          marginBottom: 10,
        }}
      >
        {story.headline}
      </Text>

      {/* Sources row */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {story.sources.map((source, i) => (
          <Text key={i} style={{ fontSize: 11, color: '#9CA3AF' }}>
            {source.source}
          </Text>
        ))}
      </View>

      {/* Key bullets */}
      <View style={{ marginBottom: 12, gap: 6 }}>
        {story.bullets.map((bullet, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#1A3A5C',
                marginTop: 7,
                flexShrink: 0,
              }}
            />
            <Text style={{ flex: 1, fontSize: 13, lineHeight: 20, color: '#374151' }}>
              {bullet}
            </Text>
          </View>
        ))}
      </View>

      {/* Summary */}
      <Text style={{ fontSize: 13, lineHeight: 20, color: '#4B5563', marginBottom: 16 }}>
        {story.summary}
      </Text>

      {/* Perspective cards */}
      <View style={{ marginBottom: 16 }}>
        <PerspectiveCards
          leftPerspective={story.leftPerspective}
          rightPerspective={story.rightPerspective}
        />
      </View>

      {/* Deep dive sections */}
      <View style={{ gap: 8, marginBottom: 16 }}>
        <DeepDiveSection
          story={story}
          type="historical"
          fetchHistorical={fetchHistorical}
          fetchScenario={fetchScenario}
          historicalCache={historicalCache}
          scenarioCache={scenarioCache}
        />
        <DeepDiveSection
          story={story}
          type="scenario"
          fetchHistorical={fetchHistorical}
          fetchScenario={fetchScenario}
          historicalCache={historicalCache}
          scenarioCache={scenarioCache}
        />
      </View>

      {/* Chat pin button */}
      <View style={{ borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 }}>
        <TouchableOpacity
          onPress={() => onPin(story)}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            alignSelf: 'flex-start',
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: isPinned ? '#1A3A5C' : '#D1D5DB',
            backgroundColor: isPinned ? '#1A3A5C' : 'transparent',
          }}
        >
          <Text style={{ fontSize: 13 }}>{isPinned ? '📌' : '💬'}</Text>
          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: isPinned ? '#FFFFFF' : '#1A3A5C',
            }}
          >
            {isPinned ? 'Chatting about this story' : 'Chat about this story'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
