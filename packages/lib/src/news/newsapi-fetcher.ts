import axios from 'axios';
import type { RawArticle, Pillar } from '../types';

// NewsAPI.org free tier endpoint
const NEWSAPI_BASE = 'https://newsapi.org/v2/everything';

// Per-pillar search queries for NewsAPI
const PILLAR_QUERIES: Record<Pillar, string> = {
  // Strict geopolitics: international relations, armed conflict, foreign policy, diplomacy
  'geopolitical':
    'war OR conflict OR diplomacy OR sanctions OR NATO OR "United Nations" OR treaty OR military OR coup OR "foreign policy" OR geopolitics OR "international relations" OR ceasefire OR "peace talks"',
  'us-politics':
    'Congress OR Senate OR "White House" OR Biden OR Trump OR SCOTUS OR legislation OR policy OR Democrats OR Republicans',
  // Technology and science focused — de-emphasises pure financial/market news
  'tech-economy':
    'AI OR "artificial intelligence" OR technology OR science OR "machine learning" OR robotics OR "space exploration" OR biotech OR "climate technology" OR innovation OR research OR breakthrough OR "quantum computing" OR cybersecurity',
};

// Top sources per pillar for NewsAPI filtering
const PILLAR_SOURCES: Record<Pillar, string> = {
  'geopolitical': 'reuters,associated-press,al-jazeera-english,the-guardian-uk,foreign-policy',
  'us-politics': 'reuters,associated-press,politico,npr,the-hill,axios',
  'tech-economy': 'techcrunch,ars-technica,wired,the-verge,reuters',
};

interface NewsApiArticle {
  title: string;
  url: string;
  source: { id: string | null; name: string };
  publishedAt: string;
  description: string | null;
  content: string | null;
}

interface NewsApiResponse {
  status: string;
  articles: NewsApiArticle[];
  totalResults: number;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function isWithinHours(dateStr: string, hours: number): boolean {
  const published = new Date(dateStr).getTime();
  return Date.now() - published < hours * 60 * 60 * 1000;
}

export async function fetchNewsApiArticlesForPillar(
  pillar: Pillar,
  apiKey: string,
  maxAgeHours = 24,
): Promise<RawArticle[]> {
  if (!apiKey) return [];

  const from = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000).toISOString();

  try {
    const response = await axios.get<NewsApiResponse>(NEWSAPI_BASE, {
      params: {
        q: PILLAR_QUERIES[pillar],
        sources: PILLAR_SOURCES[pillar],
        from,
        sortBy: 'publishedAt',
        pageSize: 15,
        language: 'en',
        apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status !== 'ok') return [];

    return response.data.articles
      .filter(a => a.title && a.url && !a.title.includes('[Removed]'))
      .filter(a => isWithinHours(a.publishedAt, maxAgeHours))
      .map(a => ({
        title: a.title,
        url: a.url,
        source: a.source.name,
        sourceDomain: extractDomain(a.url),
        publishedAt: new Date(a.publishedAt).toISOString(),
        description: (a.description ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      }));
  } catch {
    // NewsAPI failure is non-fatal; RSS results are the fallback
    return [];
  }
}

// For current event search — queries NewsAPI with a free-form user query
export async function searchNewsApi(
  query: string,
  apiKey: string,
  maxAgeHours = 24,
): Promise<RawArticle[]> {
  if (!apiKey) return [];

  const from = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000).toISOString();

  try {
    const response = await axios.get<NewsApiResponse>(NEWSAPI_BASE, {
      params: {
        q: query,
        from,
        sortBy: 'relevancy',
        pageSize: 5,
        language: 'en',
        apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status !== 'ok') return [];

    return response.data.articles
      .filter(a => a.title && a.url && !a.title.includes('[Removed]'))
      .map(a => ({
        title: a.title,
        url: a.url,
        source: a.source.name,
        sourceDomain: extractDomain(a.url),
        publishedAt: new Date(a.publishedAt).toISOString(),
        description: (a.description ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      }));
  } catch {
    return [];
  }
}
