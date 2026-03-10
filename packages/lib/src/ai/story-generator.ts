import { createAnthropicClient, MODELS, PROMPTS, parseJsonResponse, logUsage } from './index';
import type { StoryCandidate, Story } from '../types';
import { buildArticleContext } from '../news/story-selector';
import { randomUUID } from 'crypto';

interface BulletsAndSummaryResponse {
  bullets: string[];
  summary: string;
}

interface PerspectivesResponse {
  leftPerspective: string;
  rightPerspective: string;
}

// Call 1 (Haiku): Generate bullets + summary from article text
async function generateBulletsAndSummary(
  headline: string,
  articleContext: string,
  apiKey: string,
): Promise<BulletsAndSummaryResponse> {
  const client = createAnthropicClient(apiKey);
  const prompt = PROMPTS.bulletsAndSummary(headline, articleContext);

  const makeCall = async (): Promise<BulletsAndSummaryResponse | null> => {
    const response = await client.messages.create({
      model: MODELS.haiku,
      max_tokens: 400,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    });

    logUsage('bullets+summary', MODELS.haiku, response.usage);

    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    return parseJsonResponse<BulletsAndSummaryResponse>(text);
  };

  // Primary attempt
  const result = await makeCall();
  if (result && Array.isArray(result.bullets) && result.summary) return result;

  // Retry once with reinforcement per PRD Section 6.6
  const retry = await makeCall();
  if (retry && Array.isArray(retry.bullets) && retry.summary) return retry;

  throw new Error('Haiku failed to produce valid bullets/summary JSON after retry');
}

// Call 2 (Sonnet): Generate L/R perspectives from headline + summary only
async function generatePerspectives(
  headline: string,
  summary: string,
  apiKey: string,
): Promise<PerspectivesResponse> {
  const client = createAnthropicClient(apiKey);
  const prompt = PROMPTS.perspectives(headline, summary);

  const makeCall = async (): Promise<PerspectivesResponse | null> => {
    const response = await client.messages.create({
      model: MODELS.sonnet,
      max_tokens: 600,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    });

    logUsage('perspectives', MODELS.sonnet, response.usage);

    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    return parseJsonResponse<PerspectivesResponse>(text);
  };

  const result = await makeCall();
  if (result && result.leftPerspective && result.rightPerspective) return result;

  const retry = await makeCall();
  if (retry && retry.leftPerspective && retry.rightPerspective) return retry;

  throw new Error('Sonnet failed to produce valid perspectives JSON after retry');
}

// Full 2-call split for one story candidate
// Haiku → bullets + summary, then Sonnet → L/R perspectives
export async function generateStory(
  candidate: StoryCandidate,
  apiKey: string,
  timeoutMs = 25000,
): Promise<Story> {
  const articleContext = buildArticleContext(candidate);

  // Wrap both calls in a single timeout
  const storyPromise = async (): Promise<Story> => {
    const [bulletsResult, _] = await Promise.all([
      generateBulletsAndSummary(candidate.headline, articleContext, apiKey),
      Promise.resolve(), // placeholder to allow adding parallelism later
    ]);

    const perspectivesResult = await generatePerspectives(
      candidate.headline,
      bulletsResult.summary,
      apiKey,
    );

    const mostRecentArticle = candidate.articles.reduce((latest, a) =>
      new Date(a.publishedAt) > new Date(latest.publishedAt) ? a : latest,
    );

    return {
      id: randomUUID(),
      pillar: candidate.pillar,
      headline: candidate.headline,
      bullets: bulletsResult.bullets.slice(0, 5),
      summary: bulletsResult.summary,
      leftPerspective: perspectivesResult.leftPerspective,
      rightPerspective: perspectivesResult.rightPerspective,
      sources: candidate.articles.slice(0, 3).map(a => ({
        title: a.title,
        url: a.url,
        source: a.source,
      })),
      publishedAt: mostRecentArticle.publishedAt,
      historicalComparison: null,
      scenarioPlanning: null,
    };
  };

  return Promise.race([
    storyPromise(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Story generation timed out')), timeoutMs),
    ),
  ]);
}
