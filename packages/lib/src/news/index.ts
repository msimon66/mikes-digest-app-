import type { RawArticle, StoryCandidate, Pillar } from '../types';

// Domain authority tiers (higher = more authoritative)
const DOMAIN_AUTHORITY: Record<string, number> = {
  'reuters.com': 95,
  'apnews.com': 95,
  'bbc.com': 90,
  'bbc.co.uk': 90,
  'politico.com': 85,
  'wsj.com': 85,
  'nytimes.com': 85,
  'washingtonpost.com': 83,
  'theguardian.com': 82,
  'ft.com': 85,
  'bloomberg.com': 88,
  'economist.com': 88,
  'techcrunch.com': 78,
  'arstechnica.com': 80,
  'axios.com': 80,
  'thehill.com': 75,
  'npr.org': 82,
  'foreignpolicy.com': 83,
  'foreignaffairs.com': 85,
  'aljazeera.com': 80,
  'wired.com': 78,
  'technologyreview.com': 84,
  'theverge.com': 76,
};

export function getDomainAuthority(domain: string): number {
  const normalized = domain.replace('www.', '');
  return DOMAIN_AUTHORITY[normalized] ?? 50;
}

// Fuzzy similarity between two strings (0–1)
export function stringSimilarity(a: string, b: string): number {
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  const setA = new Set(na.split(' '));
  const setB = new Set(nb.split(' '));
  const intersection = [...setA].filter(w => setB.has(w)).length;
  const union = new Set([...setA, ...setB]).size;
  return intersection / union;
}

// Deduplication: returns only distinct stories per Section 3.2
export function deduplicateCandidates(candidates: StoryCandidate[]): StoryCandidate[] {
  const selected: StoryCandidate[] = [];

  for (const candidate of candidates) {
    const isDuplicate = selected.some(s => {
      const similarity = stringSimilarity(s.headline, candidate.headline);
      return similarity > 0.7;
    });
    if (!isDuplicate) {
      selected.push(candidate);
    }
    if (selected.length >= 2) break;
  }

  return selected;
}

// Score a candidate story for ranking
export function scoreCandidate(candidate: StoryCandidate, nowMs: number): number {
  const articles = candidate.articles;
  const sourceCount = articles.length;

  const avgAuthority =
    articles.reduce((sum, a) => sum + getDomainAuthority(a.sourceDomain), 0) / articles.length;

  const mostRecent = Math.max(...articles.map(a => new Date(a.publishedAt).getTime()));
  const ageHours = (nowMs - mostRecent) / (1000 * 60 * 60);
  const recencyScore = Math.max(0, 100 - ageHours * 4); // decays over 25 hours

  return avgAuthority * 0.5 + recencyScore * 0.3 + sourceCount * 10 * 0.2;
}

// Truncate article body to ~400–600 words, strip HTML
export function truncateArticleBody(html: string, maxWords = 500): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.split(' ');
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '…';
}

// RSS feed URLs per pillar
export const PILLAR_RSS_FEEDS: Record<Pillar, string[]> = {
  // Focused on international relations, conflicts, and foreign policy — not general world news
  'geopolitical': [
    'https://feeds.reuters.com/reuters/worldNews',
    'https://foreignpolicy.com/feed/',
    'https://foreignaffairs.com/rss.xml',
    'https://www.aljazeera.com/xml/rss/all.xml',
  ],
  'us-politics': [
    'https://feeds.reuters.com/reuters/politicsNews',
    'https://rss.politico.com/politics-news.xml',
    'https://thehill.com/rss/syndicator/19109',
    'https://feeds.npr.org/1014/rss.xml',
  ],
  // Weighted toward technology, AI, and science — not financial markets
  'tech-economy': [
    'https://techcrunch.com/feed/',
    'https://feeds.arstechnica.com/arstechnica/index',
    'https://www.wired.com/feed/rss',
    'https://www.technologyreview.com/feed/',
  ],
};

export * from './rss-fetcher';
export * from './newsapi-fetcher';
export * from './article-extractor';
export * from './story-selector';
