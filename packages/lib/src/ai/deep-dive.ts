import { createAnthropicClient, MODELS, PROMPTS, parseJsonResponse, logUsage } from './index';
import type { Story, ScenarioPlanning, HistoricalParallel } from '../types';

// Historical Comparison — single Sonnet call, on-demand per PRD Section 3.4
export async function generateHistoricalComparison(
  story: Story,
  apiKey: string,
  timeoutMs = 30000,
): Promise<HistoricalParallel[]> {
  const client = createAnthropicClient(apiKey);
  const prompt = PROMPTS.historicalComparison(story.headline, story.summary);

  const makeCall = async (): Promise<HistoricalParallel[] | null> => {
    const response = await client.messages.create({
      model: MODELS.sonnet,
      max_tokens: 600,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    });

    logUsage('historical-comparison', MODELS.sonnet, response.usage);

    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    const parsed = parseJsonResponse<{ parallels: HistoricalParallel[] }>(text);
    if (parsed?.parallels?.length) return parsed.parallels;
    return null;
  };

  const runWithTimeout = async (): Promise<HistoricalParallel[]> => {
    const result = await makeCall();
    if (result) return result;

    const retry = await makeCall();
    if (retry) return retry;

    throw new Error('Historical comparison generation failed after retry');
  };

  return Promise.race([
    runWithTimeout(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Historical comparison timed out')), timeoutMs),
    ),
  ]);
}

// Scenario Planning — single Sonnet call, on-demand per PRD Section 3.5
export async function generateScenarioPlanning(
  story: Story,
  apiKey: string,
  timeoutMs = 30000,
): Promise<ScenarioPlanning> {
  const client = createAnthropicClient(apiKey);

  // Pass headline + summary + both perspectives for richer scenario context
  const contextSummary = `${story.summary}\n\nLeft perspective: ${story.leftPerspective}\nRight perspective: ${story.rightPerspective}`;
  const prompt = PROMPTS.scenarioPlanning(story.headline, contextSummary);

  const makeCall = async (): Promise<ScenarioPlanning | null> => {
    const response = await client.messages.create({
      model: MODELS.sonnet,
      max_tokens: 600,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    });

    logUsage('scenario-planning', MODELS.sonnet, response.usage);

    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    const parsed = parseJsonResponse<ScenarioPlanning>(text);
    if (parsed && parsed.bestCase && parsed.mostLikely && parsed.worstCase) return parsed;
    return null;
  };

  const runWithTimeout = async (): Promise<ScenarioPlanning> => {
    const result = await makeCall();
    if (result) return result;

    const retry = await makeCall();
    if (retry) return retry;

    throw new Error('Scenario planning generation failed after retry');
  };

  return Promise.race([
    runWithTimeout(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Scenario planning timed out')), timeoutMs),
    ),
  ]);
}
