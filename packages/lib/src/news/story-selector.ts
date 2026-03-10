import type { RawArticle, StoryCandidate, Pillar } from '../types';
import {
  stringSimilarity,
  getDomainAuthority,
  deduplicateCandidates,
  scoreCandidate,
} from './index';
import { fetchRssArticlesForPillar } from './rss-fetcher';
import { fetchNewsApiArticlesForPillar } from './newsapi-fetcher';
import { enrichArticlesWithContent } from './article-extractor';

// Group a flat list of articles into topic clusters.
// Articles with >55% headline similarity are merged into the same candidate.
function clusterArticles(articles: RawArticle[], pillar: Pillar): StoryCandidate[] {
  const clusters: StoryCandidate[] = [];

  for (const article of articles) {
    let matched = false;

    for (const cluster of clusters) {
      const similarity = stringSimilarity(article.title, cluster.headline);
      if (similarity > 0.55) {
        // Merge into existing cluster — keep the highest-authority article's title as headline
        const existingAuthority = getDomainAuthority(
          cluster.articles[0]?.sourceDomain ?? '',
        );
        const newAuthority = getDomainAuthority(article.sourceDomain);

        cluster.articles.push(article);
        if (newAuthority > existingAuthority) {
          cluster.headline = article.title;
        }

        matched = true;
        break;
      }
    }

    if (!matched) {
      clusters.push({
        articles: [article],
        headline: article.title,
        score: 0,
        pillar,
      });
    }
  }

  return clusters;
}

// Score all clusters, sort by score, then deduplicate to select top 2 distinct stories
export function selectTopStories(
  articles: RawArticle[],
  pillar: Pillar,
  count = 2,
): StoryCandidate[] {
  const clusters = clusterArticles(articles, pillar);
  const now = Date.now();

  // Score each cluster
  for (const cluster of clusters) {
    cluster.score = scoreCandidate(cluster, now);
  }

  // Sort by score descending
  clusters.sort((a, b) => b.score - a.score);

  // Dedup: ensure top 2 are semantically distinct (>70% similarity = same story)
  const selected = deduplicateCandidates(clusters);

  // If we have fewer than `count` after dedup, return what we have (empty state card handles the rest)
  return selected.slice(0, count);
}

export interface PillarResult {
  pillar: Pillar;
  stories: StoryCandidate[];
  fetchedCount: number;
}

// Full pipeline for a single pillar: fetch → cluster → select → enrich with content
export async function fetchAndSelectStoriesForPillar(
  pillar: Pillar,
  newsApiKey: string,
  options: { maxAgeHours?: number; enrichContent?: boolean } = {},
): Promise<PillarResult> {
  const { maxAgeHours = 24, enrichContent = true } = options;

  // Fetch from RSS and NewsAPI in parallel
  const [rssArticles, apiArticles] = await Promise.all([
    fetchRssArticlesForPillar(pillar, maxAgeHours),
    fetchNewsApiArticlesForPillar(pillar, newsApiKey, maxAgeHours),
  ]);

  // Merge and deduplicate at the article level (same URL = discard duplicate)
  const seen = new Set<string>();
  const allArticles: RawArticle[] = [];
  for (const article of [...rssArticles, ...apiArticles]) {
    if (!seen.has(article.url)) {
      seen.add(article.url);
      allArticles.push(article);
    }
  }

  // If under 2 distinct stories in 24h window, expand to 36h
  let articles = allArticles;
  if (allArticles.length < 4 && maxAgeHours === 24) {
    const [rssExt, apiExt] = await Promise.all([
      fetchRssArticlesForPillar(pillar, 36),
      fetchNewsApiArticlesForPillar(pillar, newsApiKey, 36),
    ]);
    for (const article of [...rssExt, ...apiExt]) {
      if (!seen.has(article.url)) {
        seen.add(article.url);
        articles.push(article);
      }
    }
  }

  const selected = selectTopStories(articles, pillar);

  if (!enrichContent || selected.length === 0) {
    return { pillar, stories: selected, fetchedCount: articles.length };
  }

  // Enrich each selected story's top 3 articles with extracted content
  const enrichedStories = await Promise.all(
    selected.map(async candidate => {
      const topArticles = candidate.articles.slice(0, 3);
      const enriched = await enrichArticlesWithContent(topArticles);
      return { ...candidate, articles: enriched };
    }),
  );

  return { pillar, stories: enrichedStories, fetchedCount: articles.length };
}

// Run all 3 pillars in parallel
export async function fetchAllPillars(
  newsApiKey: string,
  options: { maxAgeHours?: number; enrichContent?: boolean } = {},
): Promise<PillarResult[]> {
  const pillars: Pillar[] = ['geopolitical', 'us-politics', 'tech-economy'];
  return Promise.all(
    pillars.map(pillar => fetchAndSelectStoriesForPillar(pillar, newsApiKey, options)),
  );
}

// Build the combined article text to send to the LLM (Strategy 1 from PRD)
export function buildArticleContext(candidate: StoryCandidate): string {
  const parts: string[] = [];

  for (const article of candidate.articles.slice(0, 3)) {
    const text = article.content ?? article.description;
    if (!text) continue;
    parts.push(`[Source: ${article.source}]\n${text}`);
  }

  return parts.join('\n\n---\n\n') || `Headline: ${candidate.headline}`;
}
