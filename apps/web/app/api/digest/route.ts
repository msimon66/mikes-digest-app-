import { fetchAllPillars } from '@daily-digest/lib';
import { runDigestPipeline } from '@daily-digest/lib';

// Allow up to 60s on Vercel Pro; free tier caps at 10s regardless
export const maxDuration = 60;

// GET /api/digest — full digest run, streamed as Server-Sent Events
// Each SSE event is a JSON-encoded DigestEvent from the orchestrator
export async function GET() {
  const anthropicKey = process.env.ANTHROPIC_API_KEY ?? '';
  const newsApiKey = process.env.NEWS_API_KEY ?? '';

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      if (!anthropicKey) {
        send({
          type: 'error',
          code: 'NO_API_KEY',
          message: 'ANTHROPIC_API_KEY is not configured. Add it in your Vercel project settings and redeploy.',
          retryable: false,
        });
        controller.close();
        return;
      }

      try {
        // Stage 1: fetch news
        send({ type: 'status', stage: 'fetching', message: 'Fetching today\'s news…', progress: 10 });
        const pillarResults = await fetchAllPillars(newsApiKey, { enrichContent: true });

        const totalStories = pillarResults.reduce((sum, pr) => sum + pr.stories.length, 0);
        if (totalStories === 0) {
          send({
            type: 'error',
            code: 'NO_STORIES',
            message: 'No news stories found for today. Try again in a few minutes.',
            retryable: true,
          });
          controller.close();
          return;
        }

        // Stage 2: AI pipeline — stories stream in as each completes
        send({ type: 'status', stage: 'analyzing', message: 'Analyzing stories…', progress: 30 });

        let storiesComplete = 0;
        for await (const event of runDigestPipeline(pillarResults, anthropicKey)) {
          if (event.type === 'story_complete') {
            storiesComplete++;
            const progress = 30 + Math.round((storiesComplete / totalStories) * 55);
            send({ ...event, progress });
          } else if (event.type === 'story_error') {
            send(event);
          } else if (event.type === 'quote_complete') {
            send({ ...event, progress: 90 });
          } else if (event.type === 'done') {
            send({ ...event, progress: 100 });
          }
        }
      } catch (error) {
        send({
          type: 'error',
          code: 'DIGEST_FAILED',
          message: 'Something went wrong generating your digest.',
          retryable: true,
          detail: error instanceof Error ? error.message : String(error),
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
