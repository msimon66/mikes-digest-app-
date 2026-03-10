import { NextRequest, NextResponse } from 'next/server';
import {
  searchNewsApi,
  fetchRssArticlesForPillar,
  selectTopStories,
  enrichArticlesWithContent,
  buildArticleContext,
} from '@daily-digest/lib';
import type { RawArticle } from '@daily-digest/lib';

// GET /api/news/search?q=<query>
// Fetches live news for a user search query and returns a single StoryCandidate
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim();

  if (!query) {
    return NextResponse.json(
      { error: { code: 'MISSING_QUERY', message: 'Query parameter q is required.', retryable: false } },
      { status: 400 },
    );
  }

  const newsApiKey = process.env.NEWS_API_KEY ?? '';

  try {
    // Fetch from NewsAPI with the user's query
    const apiArticles = await searchNewsApi(query, newsApiKey, 72); // 72h window for search

    // Also do a lightweight RSS scan across all pillars to supplement
    const [geo, pol, tech] = await Promise.all([
      fetchRssArticlesForPillar('geopolitical', 72),
      fetchRssArticlesForPillar('us-politics', 72),
      fetchRssArticlesForPillar('tech-economy', 72),
    ]);
    const rssArticles: RawArticle[] = [...geo, ...pol, ...tech];

    // Filter RSS articles by keyword relevance to the query
    const queryTokens = query.toLowerCase().split(/\s+/);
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
    const candidates = selectTopStories(allArticles, 'geopolitical', 1); // pillar is cosmetic for search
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

    // Enrich with content
    const enriched = await enrichArticlesWithContent(candidate.articles.slice(0, 3));
    candidate.articles = enriched;

    return NextResponse.json(
      {
        candidate: {
          ...candidate,
          articleContext: buildArticleContext(candidate),
        },
        query,
        searchedAt: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('[/api/news/search] Error:', error);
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
