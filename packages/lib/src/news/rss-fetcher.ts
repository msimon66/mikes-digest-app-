import Parser from 'rss-parser';
import type { RawArticle, Pillar } from '../types';
import { getDomainAuthority, PILLAR_RSS_FEEDS } from './index';

const parser = new Parser({
  timeout: 10000,
  customFields: {
    item: ['media:content', 'content:encoded'],
  },
});

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function isWithinHours(dateStr: string | undefined, hours: number): boolean {
  if (!dateStr) return false;
  const published = new Date(dateStr).getTime();
  if (isNaN(published)) return false;
  return Date.now() - published < hours * 60 * 60 * 1000;
}

async function fetchFeed(url: string, pillar: Pillar, maxAgeHours = 24): Promise<RawArticle[]> {
  try {
    const feed = await parser.parseURL(url);
    const articles: RawArticle[] = [];

    for (const item of feed.items ?? []) {
      const pubDate = item.pubDate ?? item.isoDate;
      if (!isWithinHours(pubDate, maxAgeHours)) continue;

      const articleUrl = item.link ?? '';
      if (!articleUrl) continue;

      const domain = extractDomain(articleUrl);
      const description =
        item.contentSnippet ?? item.content ?? item.summary ?? '';

      articles.push({
        title: item.title ?? '',
        url: articleUrl,
        source: feed.title ?? domain,
        sourceDomain: domain,
        publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        description: description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      });
    }

    return articles;
  } catch {
    // Silently skip failed feeds — partial results are acceptable
    return [];
  }
}

export async function fetchRssArticlesForPillar(
  pillar: Pillar,
  maxAgeHours = 24,
): Promise<RawArticle[]> {
  const feeds = PILLAR_RSS_FEEDS[pillar];

  const results = await Promise.allSettled(
    feeds.map(url => fetchFeed(url, pillar, maxAgeHours)),
  );

  const articles: RawArticle[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
    }
  }

  // Sort by recency then domain authority
  return articles.sort((a, b) => {
    const timeDiff = new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    if (Math.abs(timeDiff) > 30 * 60 * 1000) return timeDiff; // >30min gap → sort by time
    return getDomainAuthority(b.sourceDomain) - getDomainAuthority(a.sourceDomain);
  });
}

export async function fetchAllRssArticles(
  maxAgeHours = 24,
): Promise<Record<Pillar, RawArticle[]>> {
  const pillars: Pillar[] = ['geopolitical', 'us-politics', 'tech-economy'];
  const results = await Promise.all(
    pillars.map(p => fetchRssArticlesForPillar(p, maxAgeHours)),
  );
  return {
    'geopolitical': results[0],
    'us-politics': results[1],
    'tech-economy': results[2],
  };
}
