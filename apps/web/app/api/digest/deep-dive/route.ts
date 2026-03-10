import { NextRequest, NextResponse } from 'next/server';
import { generateHistoricalComparison, generateScenarioPlanning } from '@daily-digest/lib';
import type { Story } from '@daily-digest/lib';

export const maxDuration = 60;

// POST /api/digest/deep-dive
// Body: { type: 'historical' | 'scenario', story: Story }
export async function POST(request: NextRequest) {
  const anthropicKey = process.env.ANTHROPIC_API_KEY ?? '';
  if (!anthropicKey) {
    return NextResponse.json(
      { error: { code: 'NO_API_KEY', message: 'ANTHROPIC_API_KEY is not configured.', retryable: false } },
      { status: 500 },
    );
  }

  let body: { type: 'historical' | 'scenario'; story: Story };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_BODY', message: 'Invalid request body.', retryable: false } },
      { status: 400 },
    );
  }

  const { type, story } = body;
  if (!type || !story || !story.headline || !story.summary) {
    return NextResponse.json(
      { error: { code: 'MISSING_FIELDS', message: 'type and story are required.', retryable: false } },
      { status: 400 },
    );
  }

  try {
    if (type === 'historical') {
      const historicalComparison = await generateHistoricalComparison(story, anthropicKey);
      return NextResponse.json({ historicalComparison }, { status: 200 });
    }

    if (type === 'scenario') {
      const scenarioPlanning = await generateScenarioPlanning(story, anthropicKey);
      return NextResponse.json({ scenarioPlanning }, { status: 200 });
    }

    return NextResponse.json(
      { error: { code: 'INVALID_TYPE', message: 'type must be "historical" or "scenario".', retryable: false } },
      { status: 400 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const isTimeout = message.includes('timed out');
    return NextResponse.json(
      {
        error: {
          code: isTimeout ? 'DEEP_DIVE_TIMEOUT' : 'DEEP_DIVE_FAILED',
          message: 'Analysis could not be completed. Tap to try again.',
          retryable: true,
        },
      },
      { status: 500 },
    );
  }
}
