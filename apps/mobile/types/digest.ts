export type Pillar = 'geopolitical' | 'us-politics' | 'tech-economy';

export interface Story {
  id: string;
  pillar: Pillar;
  headline: string;
  bullets: string[];
  summary: string;
  leftPerspective: string;
  rightPerspective: string;
  sources: { title: string; url: string; source: string }[];
  publishedAt: string;
  historicalComparison: HistoricalParallel[] | null;
  scenarioPlanning: ScenarioPlanning | null;
}

export interface HistoricalParallel {
  title: string;
  body: string;
}

export interface ScenarioPlanning {
  bestCase: string;
  mostLikely: string;
  worstCase: string;
}

export interface PhilosophicalQuote {
  quote: string;
  philosopher: string;
  era: string;
  school: string;
  contextNote: string;
}

export interface DigestResult {
  stories: Story[];
  quote: PhilosophicalQuote;
  generatedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
