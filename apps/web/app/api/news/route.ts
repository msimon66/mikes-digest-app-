import { NextResponse } from 'next/server';
import { fetchAllPillars } from '@daily-digest/lib';

// GET /api/news — fetch and select top 2 stories per pillar
// Called by the frontend when user taps "Run Today's Digest"
export async function GET() {
  const newsApiKey = process.env.NEWS_API_KEY ?? '';

  try {
    const results = await fetchAllPillars(newsApiKey, { enrichContent: true });

    return NextResponse.json(
      { pillars: results, fetchedAt: new Date().toISOString() },
      { status: 200 },
    );
  } catch (error) {
    console.error('[/api/news] Error:', error);
    return NextResponse.json(
      {
        error: {
          code: 'NEWS_FETCH_FAILED',
          message: 'Could not load news stories. Check your connection and try again.',
          retryable: true,
        },
      },
      { status: 500 },
    );
  }
}
