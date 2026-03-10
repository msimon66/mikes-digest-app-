import { NextRequest, NextResponse } from 'next/server';
import { createAnthropicClient, MODELS } from '@daily-digest/lib';
import type { Story, ChatMessage } from '@daily-digest/lib';

export const maxDuration = 60;

const MAX_HISTORY = 10; // PRD Section 4.3
const MAX_CONTEXT_TOKENS_APPROX = 800; // ~800 token cap for full-digest context

// Compress all session stories into a compact context block (~800 tokens)
function buildFullDigestContext(stories: Story[]): string {
  return stories
    .map(
      (s, i) =>
        `Story ${i + 1} [${s.pillar}]: ${s.headline}\n${s.bullets.slice(0, 3).join('. ')}`,
    )
    .join('\n\n')
    .slice(0, MAX_CONTEXT_TOKENS_APPROX * 4); // rough char estimate (4 chars/token)
}

// Build focused context for a pinned story
function buildPinnedStoryContext(story: Story): string {
  return [
    `Headline: ${story.headline}`,
    `Key Points: ${story.bullets.join(' ')}`,
    `Summary: ${story.summary}`,
    `Left Perspective: ${story.leftPerspective}`,
    `Right Perspective: ${story.rightPerspective}`,
  ].join('\n\n');
}

// POST /api/chat
// Body: { messages: ChatMessage[], stories: Story[], pinnedStory?: Story }
export async function POST(request: NextRequest) {
  const anthropicKey = process.env.ANTHROPIC_API_KEY ?? '';
  if (!anthropicKey) {
    return NextResponse.json(
      { error: { code: 'NO_API_KEY', message: 'ANTHROPIC_API_KEY is not configured.', retryable: false } },
      { status: 500 },
    );
  }

  let body: { messages: ChatMessage[]; stories: Story[]; pinnedStory?: Story };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_BODY', message: 'Invalid request body.', retryable: false } },
      { status: 400 },
    );
  }

  const { messages, stories, pinnedStory } = body;

  if (!messages || messages.length === 0) {
    return NextResponse.json(
      { error: { code: 'MISSING_MESSAGES', message: 'messages is required.', retryable: false } },
      { status: 400 },
    );
  }

  // Cap history at last 10 exchanges (20 messages)
  const cappedMessages = messages.slice(-MAX_HISTORY * 2);

  // Build context block
  const contextBlock = pinnedStory
    ? buildPinnedStoryContext(pinnedStory)
    : buildFullDigestContext(stories ?? []);

  const systemPrompt = [
    'You are an informed assistant helping a reader understand today\'s news digest.',
    'Answer questions based on the provided story context and your training knowledge.',
    'Be concise, factual, and non-partisan.',
    'If asked something outside the provided context, say so clearly — do not speculate beyond what the evidence supports.',
    '',
    pinnedStory
      ? `The reader is asking about this specific story:\n\n${contextBlock}`
      : `Today's digest stories:\n\n${contextBlock}`,
  ].join('\n');

  try {
    const client = createAnthropicClient(anthropicKey);

    const response = await Promise.race([
      client.messages.create({
        model: MODELS.sonnet,
        max_tokens: 600,
        system: systemPrompt,
        messages: cappedMessages.map(m => ({ role: m.role, content: m.content })),
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Chatbot response timed out')), 30000),
      ),
    ]);

    const text = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    return NextResponse.json({ content: text }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      {
        error: {
          code: 'CHAT_FAILED',
          message: 'Could not get a response. Tap to retry.',
          retryable: true,
          detail: message,
        },
      },
      { status: 500 },
    );
  }
}
