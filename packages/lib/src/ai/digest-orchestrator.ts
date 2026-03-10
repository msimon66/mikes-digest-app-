import type { Story, PhilosophicalQuote, DigestResult } from '../types';
import type { PillarResult } from '../news/story-selector';
import { generateStory } from './story-generator';
import { generatePhilosophicalQuote } from './quote-generator';

export type DigestEvent =
  | { type: 'story_complete'; story: Story; index: number; total: number }
  | { type: 'story_error'; pillar: string; index: number; error: string }
  | { type: 'quote_complete'; quote: PhilosophicalQuote }
  | { type: 'done'; result: DigestResult };

// Runs the full AI editorial pipeline for all pillar results.
// Yields events as each story completes so the UI can stream them in.
// Stories within each pillar are generated sequentially (Haiku→Sonnet dependency),
// but all 6 stories run concurrently across pillars.
export async function* runDigestPipeline(
  pillarResults: PillarResult[],
  apiKey: string,
): AsyncGenerator<DigestEvent> {
  const allCandidates = pillarResults.flatMap(pr =>
    pr.stories.map(story => ({ candidate: story, pillar: pr.pillar })),
  );
  const total = allCandidates.length;

  if (total === 0) {
    const emptyResult: DigestResult = {
      stories: [],
      quote: {
        quote: 'The measure of a man is what he does with power.',
        philosopher: 'Plato',
        era: 'Ancient Greece, 428–348 BC',
        school: 'Platonism',
        contextNote: 'No stories were available today.',
      },
      generatedAt: new Date().toISOString(),
    };
    yield { type: 'done', result: emptyResult };
    return;
  }

  // Run all story generations concurrently, collecting results with their indices
  const storyPromises = allCandidates.map(({ candidate }, index) =>
    generateStory(candidate, apiKey)
      .then(story => ({ success: true as const, story, index }))
      .catch(error => ({
        success: false as const,
        index,
        pillar: candidate.pillar,
        error: error instanceof Error ? error.message : String(error),
      })),
  );

  const completedStories: Story[] = [];

  // Yield each result as it resolves using Promise.race over remaining promises
  const pending = new Map(storyPromises.map((p, i) => [i, p]));

  while (pending.size > 0) {
    // Race all remaining promises
    const settled = await Promise.race(
      [...pending.entries()].map(([key, promise]) =>
        promise.then(result => ({ key, result })),
      ),
    );

    pending.delete(settled.key);

    if (settled.result.success) {
      completedStories.push(settled.result.story);
      yield {
        type: 'story_complete',
        story: settled.result.story,
        index: settled.result.index,
        total,
      };
    } else {
      yield {
        type: 'story_error',
        pillar: settled.result.pillar,
        index: settled.result.index,
        error: settled.result.error,
      };
    }
  }

  // Generate philosophical quote after all stories are done
  const quote = await generatePhilosophicalQuote(completedStories, apiKey);
  yield { type: 'quote_complete', quote };

  yield {
    type: 'done',
    result: {
      stories: completedStories,
      quote,
      generatedAt: new Date().toISOString(),
    },
  };
}

// Non-streaming version — resolves when everything is done
export async function runDigestPipelineSync(
  pillarResults: PillarResult[],
  apiKey: string,
): Promise<DigestResult> {
  const stories: Story[] = [];
  let quote: PhilosophicalQuote | null = null;

  for await (const event of runDigestPipeline(pillarResults, apiKey)) {
    if (event.type === 'story_complete') stories.push(event.story);
    if (event.type === 'quote_complete') quote = event.quote;
    if (event.type === 'done') return event.result;
  }

  return {
    stories,
    quote: quote ?? {
      quote: 'The measure of a man is what he does with power.',
      philosopher: 'Plato',
      era: 'Ancient Greece, 428–348 BC',
      school: 'Platonism',
      contextNote: '',
    },
    generatedAt: new Date().toISOString(),
  };
}
