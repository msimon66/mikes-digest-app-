import Anthropic from '@anthropic-ai/sdk';
import type { Story, PhilosophicalQuote, ScenarioPlanning } from '../types';

// Model IDs per PRD Section 5.1
export const MODELS = {
  haiku: 'claude-haiku-4-5-20251001',
  sonnet: 'claude-sonnet-4-6',
} as const;

// Prompt templates from PRD Appendix B
export const PROMPTS = {
  bulletsAndSummary: (headline: string, articleText: string) => ({
    system: 'You are a neutral news editor. Return only valid JSON. No preamble. No markdown.',
    user: `Analyze the following news story and return a JSON object.\n\nHEADLINE: ${headline}\n\nSOURCE TEXT (truncated, max 3 sources):\n${articleText}\n\nReturn exactly this JSON structure:\n{\n  "bullets": ["string", "string", "string"],\n  "summary": "string"\n}\n\nRules:\n- bullets: 3–5 items. Each item must be under 25 words. Factual only. No opinion or political framing.\n- summary: Exactly 4 sentences. Objective, third-person voice. Explains what happened and why it matters.\n- Return only valid JSON. No other text.`,
  }),

  perspectives: (headline: string, summary: string) => ({
    system: 'You are a balanced political analyst. Return only valid JSON. No preamble. No markdown.',
    user: `Generate balanced political perspectives for this news story.\n\nHEADLINE: ${headline}\nSUMMARY: ${summary}\n\nReturn exactly this JSON structure:\n{\n  "leftPerspective": "string",\n  "rightPerspective": "string"\n}\n\nRules:\n- leftPerspective: 60–80 words. How progressive/liberal commentators and social media are framing this.\n- rightPerspective: 60–80 words. How conservative/right-of-center commentators are framing this.\n- Both perspectives must be presented as fair, good-faith representations.\n- Do not imply either perspective is correct or incorrect.\n- Word count must be approximately equal between left and right.\n- Return only valid JSON. No other text.`,
  }),

  historicalComparison: (headline: string, summary: string) => ({
    system: 'You are a senior historian and geopolitical analyst. Return only valid JSON. No preamble.',
    user: `Provide historical context for this news story as exactly 2 named historical parallels.\n\nHEADLINE: ${headline}\nSUMMARY: ${summary}\n\nReturn exactly this JSON structure:\n{\n  "parallels": [\n    { "title": "string", "body": "string" },\n    { "title": "string", "body": "string" }\n  ]\n}\n\nRules:\n- Exactly 2 parallels.\n- title: A concise label identifying the historical event and approximate dates, e.g. "Korean War (1950–1953)".\n- body: 60–100 words. Describe what happened, how it resolved, what is similar to today, and what is meaningfully different.\n- Analytical tone. No political opinion.\n- Return only valid JSON. No other text.`,
  }),

  scenarioPlanning: (headline: string, summary: string) => ({
    system: 'You are a strategic analyst. Return only valid JSON. No preamble.',
    user: `Analyze how this story could unfold.\n\nHEADLINE: ${headline}\nSUMMARY: ${summary}\n\nReturn exactly this JSON structure:\n{\n  "bestCase": "string",\n  "mostLikely": "string",\n  "worstCase": "string"\n}\n\nRules:\n- bestCase: 60–100 words. Most optimistic realistic outcome. What would need to go right.\n- mostLikely: 60–100 words. What current evidence and historical precedent suggest.\n- worstCase: 60–100 words. Most realistic negative outcome. What conditions would produce it.\n- Use named actors and concrete outcomes where possible.\n- Tone: sober, strategic, non-partisan.\n- Return only valid JSON. No other text.`,
  }),

  philosophicalQuote: (headlines: string[], themes: string) => ({
    system: 'You are a philosopher and curator of ancient wisdom. Return only valid JSON. No preamble.',
    user: `Select the most contextually appropriate philosophical quote for today's news digest.\n\nTODAY'S STORY HEADLINES:\n${headlines.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\nDOMINANT THEMES: ${themes}\n\nReturn exactly this JSON structure:\n{\n  "quote": "string",\n  "philosopher": "string",\n  "era": "string",\n  "school": "string",\n  "contextNote": "string"\n}\n\nRules:\n- quote: The exact quote text.\n- philosopher: Full name.\n- era: Approximate dates and region.\n- school: Philosophical school.\n- contextNote: 2–3 sentences explaining why this quote connects to today's stories.\n- Choose from: Marcus Aurelius, Seneca, Epictetus, Aristotle, Plato, Socrates, Sun Tzu, Confucius, Lao Tzu, Heraclitus, Thucydides, Cicero, Plutarch.\n- Return only valid JSON. No other text.`,
  }),
};

// Safe JSON parse with retry support
export function parseJsonResponse<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    // Try to extract JSON from response if wrapped in markdown
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) {
      try {
        return JSON.parse(match[1]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

// Create Anthropic client (must be called server-side only)
export function createAnthropicClient(apiKey: string): Anthropic {
  return new Anthropic({ apiKey });
}

// Token usage logger — writes to server console so cost can be tracked in logs
export function logUsage(
  label: string,
  model: string,
  usage: { input_tokens: number; output_tokens: number },
): void {
  // Approximate pricing (USD per million tokens) as of 2025
  const inRate = model.includes('haiku') ? 0.80 : 3.00;
  const outRate = model.includes('haiku') ? 4.00 : 15.00;
  const cost =
    (usage.input_tokens / 1_000_000) * inRate +
    (usage.output_tokens / 1_000_000) * outRate;
  console.log(
    `[token-usage] ${label} model=${model} in=${usage.input_tokens} out=${usage.output_tokens} ~$${cost.toFixed(5)}`,
  );
}

export * from './story-generator';
export * from './quote-generator';
export * from './deep-dive';
export * from './digest-orchestrator';
