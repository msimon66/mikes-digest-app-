import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import type { Story, ScenarioPlanning, HistoricalParallel } from '../../types/digest';

interface DeepDiveSectionProps {
  story: Story;
  type: 'historical' | 'scenario';
  fetchHistorical: (story: Story) => Promise<HistoricalParallel[]>;
  fetchScenario: (story: Story) => Promise<ScenarioPlanning>;
  historicalCache: Record<string, HistoricalParallel[]>;
  scenarioCache: Record<string, ScenarioPlanning>;
}

export function DeepDiveSection({
  story,
  type,
  fetchHistorical,
  fetchScenario,
  historicalCache,
  scenarioCache,
}: DeepDiveSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  const cachedHistorical = historicalCache[story.id];
  const cachedScenario = scenarioCache[story.id];
  const isCached = type === 'historical' ? !!cachedHistorical : !!cachedScenario;

  const label = type === 'historical' ? 'Historical Context' : 'Scenario Planning';

  const handleToggle = async () => {
    const opening = !isOpen;
    setIsOpen(opening);

    if (!opening || isCached || hasTriggered) return;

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
      setError(err instanceof Error ? err.message : 'Analysis could not be completed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = async () => {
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
      setError(err instanceof Error ? err.message : 'Analysis could not be completed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        overflow: 'hidden',
      }}
    >
      {/* Header row */}
      <TouchableOpacity
        onPress={handleToggle}
        activeOpacity={0.7}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <Text style={{ fontSize: 13, fontWeight: '600', color: '#1A3A5C' }}>{label}</Text>
        <Text style={{ fontSize: 14, color: '#6B7280' }}>{isOpen ? '▼' : '▶'}</Text>
      </TouchableOpacity>

      {/* Content */}
      {isOpen && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
          {isLoading && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 }}>
              <ActivityIndicator size="small" color="#1A3A5C" />
              <Text style={{ fontSize: 13, color: '#6B7280' }}>Generating analysis…</Text>
            </View>
          )}

          {error && !isLoading && (
            <View style={{ paddingVertical: 8 }}>
              <Text style={{ fontSize: 13, color: '#DC2626', marginBottom: 8 }}>{error}</Text>
              <TouchableOpacity onPress={handleRetry} activeOpacity={0.7}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#1A3A5C', textDecorationLine: 'underline' }}>
                  Try again
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!isLoading && !error && type === 'historical' && cachedHistorical && (
            <View style={{ gap: 16 }}>
              {cachedHistorical.map((parallel, i) => (
                <View key={i}>
                  <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: '#6B7280', marginBottom: 4 }}>
                    {parallel.title}
                  </Text>
                  <Text style={{ fontSize: 13, lineHeight: 20, color: '#374151' }}>
                    {parallel.body}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {!isLoading && !error && type === 'scenario' && cachedScenario && (
            <View style={{ gap: 10 }}>
              {/* Best Case */}
              <View style={{ borderRadius: 8, padding: 12, backgroundColor: '#F0FDF4' }}>
                <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: '#16A34A', marginBottom: 4 }}>
                  Best Case
                </Text>
                <Text style={{ fontSize: 13, lineHeight: 19, color: '#374151' }}>
                  {cachedScenario.bestCase}
                </Text>
              </View>

              {/* Most Likely */}
              <View style={{ borderRadius: 8, padding: 12, backgroundColor: '#F9FAFB' }}>
                <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: '#6B7280', marginBottom: 4 }}>
                  Most Likely
                </Text>
                <Text style={{ fontSize: 13, lineHeight: 19, color: '#374151' }}>
                  {cachedScenario.mostLikely}
                </Text>
              </View>

              {/* Worst Case */}
              <View style={{ borderRadius: 8, padding: 12, backgroundColor: '#FEF2F2' }}>
                <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: '#DC2626', marginBottom: 4 }}>
                  Worst Case
                </Text>
                <Text style={{ fontSize: 13, lineHeight: 19, color: '#374151' }}>
                  {cachedScenario.worstCase}
                </Text>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
