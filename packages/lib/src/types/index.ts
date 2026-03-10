// Core story type shared across web and mobile

export type Pillar = 'geopolitical' | 'us-politics' | 'tech-economy';

export interface RawArticle {
  title: string;
  url: string;
  source: string;
  sourceDomain: string;
  publishedAt: string; // ISO 8601
  description: string;
  content?: string; // truncated body, 400–600 words
}

export interface StoryCandidate {
  articles: RawArticle[];
  headline: string;
  score: number; // composite ranking score
  pillar: Pillar;
}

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
  // On-demand deep dives (null until loaded)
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

export interface SearchResult {
  story: Story;
  query: string;
  searchedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface DigestRunStatus {
  stage: 'idle' | 'fetching' | 'analyzing' | 'writing' | 'done' | 'error';
  progress: number; // 0–100
  message: string;
}

export type ApiError = {
  code: string;
  message: string;
  retryable: boolean;
};
