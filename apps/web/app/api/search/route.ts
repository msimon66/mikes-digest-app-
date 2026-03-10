import { NextRequest, NextResponse } from 'next/server';
import {
  searchNewsApi,
  fetchRssArticlesForPillar,
  selectTopStories,
  enrichArticlesWithContent,
  generateStory,
} from '@daily-digest/lib';
import type { RawArticle } from '@daily-digest/lib';

// POST /api/search — convenience endpoint for current event search
// Body: { query: string }
// Fetches candidate from news pipeline, runs AI pipeline, returns Story
export async function POST(request: NextRequest) {
  const anthropicKey = process.env.ANTHROPIC_API_KEY ?? '';
  const newsApiKey = process.env.NEWS_API_KEY ?? '';

  if (!anthropicKey) {
    return NextResponse.json(
      { error: { code: 'NO_API_KEY', message: 'ANTHROPIC_API_KEY is not configured.', retryable: false } },
      { status: 500 },
    );
  }

  let body: { query: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_BODY', message: 'Invalid request body.', retryable: false } },
      { status: 400 },
    );
  }

  const { query } = body;
  if (!query?.trim()) {
    return NextResponse.json(
      { error: { code: 'MISSING_QUERY', message: 'query is required.', retryable: false } },
      { status: 400 },
    );
  }

  try {
    // Fetch from NewsAPI with user's query
    const apiArticles = await searchNewsApi(query.trim(), newsApiKey, 72);

    // Supplement with RSS articles from all pillars
    const [geo, pol, tech] = await Promise.all([
      fetchRssArticlesForPillar('geopolitical', 72),
      fetchRssArticlesForPillar('us-politics', 72),
      fetchRssArticlesForPillar('tech-economy', 72),
    ]);
    const rssArticles: RawArticle[] = [...geo, ...pol, ...tech];

    // Filter RSS articles by keyword relevance
    const queryTokens = query.trim().toLowerCase().split(/\s+/);
    const relevantRss = rssArticles.filter(a => {
      const text = (a.title + ' ' + a.description).toLowerCase();
      return queryTokens.some(token => token.length > 3 && text.includes(token));
    });

    // Merge and deduplicate by URL
    const seen = new Set<string>();
    const allArticles: RawArticle[] = [];
    for (const article of [...apiArticles, ...relevantRss]) {
      if (!seen.has(article.url)) {
        seen.add(article.url);
        allArticles.push(article);
      }
    }

    if (allArticles.length === 0) {
      return NextResponse.json(
        {
          error: {
            code: 'NO_RESULTS',
            message: `No recent stories found for "${query}". Try a different search term.`,
            retryable: false,
          },
          query,
        },
        { status: 404 },
      );
    }

    // Select the single top story candidate
    const candidates = selectTopStories(allArticles, 'geopolitical', 1);
    if (candidates.length === 0) {
      return NextResponse.json(
        {
          error: {
            code: 'NO_RESULTS',
            message: `No recent stories found for "${query}". Try a different search term.`,
            retryable: false,
          },
          query,
        },
        { status: 404 },
      );
    }

    const candidate = candidates[0];

    // Enrich with full article content
    const enriched = await enrichArticlesWithContent(candidate.articles.slice(0, 3));
    candidate.articles = enriched;

    // Run 2-call AI pipeline to produce a full Story
    const story = await generateStory(candidate, anthropicKey);

    return NextResponse.json(
      { story, query, isSearchResult: true },
      { status: 200 },
    );
  } catch (error) {
    console.error('[/api/search] Error:', error);
    return NextResponse.json(
      {
        error: {
          code: 'SEARCH_FAILED',
          message: 'Could not load results for your search. Tap to try again.',
          retryable: true,
        },
        query,
      },
      { status: 500 },
    );
  }
}
