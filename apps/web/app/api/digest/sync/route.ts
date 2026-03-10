import { NextResponse } from 'next/server';
import { fetchAllPillars, runDigestPipelineSync } from '@daily-digest/lib';

// GET /api/digest/sync — same as /api/digest but returns full JSON (no SSE)
// Used by the iOS/mobile client where EventSource is unavailable
export async function GET() {
  const anthropicKey = process.env.ANTHROPIC_API_KEY ?? '';
  const newsApiKey = process.env.NEWS_API_KEY ?? '';

  if (!anthropicKey) {
    return NextResponse.json(
      { error: { code: 'NO_API_KEY', message: 'ANTHROPIC_API_KEY is not configured.', retryable: false } },
      { status: 500 },
    );
  }

  try {
    const pillarResults = await fetchAllPillars(newsApiKey, { enrichContent: true });
    const result = await runDigestPipelineSync(pillarResults, anthropicKey);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'DIGEST_FAILED',
          message: 'Something went wrong generating your digest.',
          retryable: true,
          detail: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 },
    );
  }
}
