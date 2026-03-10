import { createAnthropicClient, MODELS, PROMPTS, parseJsonResponse, logUsage } from './index';
import type { Story, PhilosophicalQuote } from '../types';

interface QuoteResponse {
  quote: string;
  philosopher: string;
  era: string;
  school: string;
  contextNote: string;
}

// Extract dominant themes from story headlines for the quote prompt
function extractThemes(stories: Story[]): string {
  const pillarThemes: Record<string, string> = {
    'geopolitical': 'international conflict, diplomacy, power',
    'us-politics': 'governance, democracy, policy',
    'tech-economy': 'technology, science, innovation, human progress',
  };

  const activePillars = [...new Set(stories.map(s => s.pillar))];
  return activePillars.map(p => pillarThemes[p] ?? p).join('; ');
}

export async function generatePhilosophicalQuote(
  stories: Story[],
  apiKey: string,
  timeoutMs = 25000,
): Promise<PhilosophicalQuote> {
  const client = createAnthropicClient(apiKey);
  const headlines = stories.map(s => s.headline);
  const themes = extractThemes(stories);
  const prompt = PROMPTS.philosophicalQuote(headlines, themes);

  const makeCall = async (): Promise<QuoteResponse | null> => {
    const response = await client.messages.create({
      model: MODELS.haiku,
      max_tokens: 300,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    });

    logUsage('philosophical-quote', MODELS.haiku, response.usage);

    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    return parseJsonResponse<QuoteResponse>(text);
  };

  const quotePromise = async (): Promise<PhilosophicalQuote> => {
    const result = await makeCall();
    if (result && result.quote && result.philosopher) return result;

    const retry = await makeCall();
    if (retry && retry.quote && retry.philosopher) return retry;

    // Hard fallback — never block the digest on a missing quote
    return {
      quote: 'The measure of a man is what he does with power.',
      philosopher: 'Plato',
      era: 'Ancient Greece, 428–348 BC',
      school: 'Platonism',
      contextNote:
        "Today's stories reflect the enduring interplay between authority and accountability that Plato explored throughout his philosophical works.",
    };
  };

  return Promise.race([
    quotePromise(),
    new Promise<PhilosophicalQuote>((resolve) =>
      setTimeout(
        () =>
          resolve({
            quote: 'What we achieve inwardly will change outer reality.',
            philosopher: 'Plutarch',
            era: 'Roman Empire, 46–119 AD',
            school: 'Middle Platonism',
            contextNote:
              "Today's events remind us that the decisions made by individuals and institutions reverberate outward into the world.",
          }),
        timeoutMs,
      ),
    ),
  ]);
}
