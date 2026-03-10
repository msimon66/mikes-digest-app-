import type { Story, ScenarioPlanning } from '@daily-digest/lib';
import { StoryCard } from '@/components/digest/StoryCard';

interface SearchResultCardProps {
  story: Story;
  storyNumber: number;
  onPin: (story: Story) => void;
  isPinned: boolean;
  fetchHistorical: (story: Story) => Promise<string>;
  fetchScenario: (story: Story) => Promise<ScenarioPlanning>;
  historicalCache: Record<string, string>;
  scenarioCache: Record<string, ScenarioPlanning>;
}

const PILLAR_LABELS: Record<string, string> = {
  geopolitical: 'Geopolitical Events',
  'us-politics': 'U.S. Politics',
  'tech-economy': 'Technology & Economy',
};

export function SearchResultCard({
  story,
  storyNumber,
  onPin,
  isPinned,
  fetchHistorical,
  fetchScenario,
  historicalCache,
  scenarioCache,
}: SearchResultCardProps) {
  return (
    <StoryCard
      story={story}
      pillarLabel={PILLAR_LABELS[story.pillar] ?? story.pillar}
      storyNumber={storyNumber}
      onPin={onPin}
      isPinned={isPinned}
      fetchHistorical={fetchHistorical}
      fetchScenario={fetchScenario}
      historicalCache={historicalCache}
      scenarioCache={scenarioCache}
      isSearchResult
    />
  );
}
