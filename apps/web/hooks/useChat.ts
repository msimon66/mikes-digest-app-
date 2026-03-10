'use client';
import { useState, useRef, useCallback } from 'react';
import type { Story, ChatMessage } from '@daily-digest/lib';

const MAX_HISTORY = 10; // per PRD Section 4.3

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pinnedStory, setPinnedStory] = useState<Story | null>(null);

  // Ref mirrors state so send() always reads the latest messages without
  // being recreated on every message added.
  const messagesRef = useRef<ChatMessage[]>([]);
  const pinnedStoryRef = useRef<Story | null>(null);

  const send = useCallback(async (content: string, stories: Story[]) => {
    if (!content.trim()) return;

    const userMessage: ChatMessage = { role: 'user', content: content.trim() };
    const nextMessages = [...messagesRef.current, userMessage];

    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-MAX_HISTORY * 2), // cap before sending
          stories,
          pinnedStory: pinnedStoryRef.current ?? undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsLoading(false);
        setError(data?.error?.message ?? 'Could not get a response. Tap to retry.');
        return;
      }

      const assistantMessage: ChatMessage = { role: 'assistant', content: data.content };
      const withAssistant = [...messagesRef.current, assistantMessage];
      messagesRef.current = withAssistant;
      setMessages(withAssistant);
      setIsLoading(false);
      setError(null);
    } catch {
      setIsLoading(false);
      setError('Could not get a response. Tap to retry.');
    }
  }, []);

  const pin = useCallback((story: Story) => {
    pinnedStoryRef.current = story;
    setPinnedStory(story);
  }, []);

  const unpin = useCallback(() => {
    pinnedStoryRef.current = null;
    setPinnedStory(null);
  }, []);

  const clear = useCallback(() => {
    messagesRef.current = [];
    setMessages([]);
    setError(null);
  }, []);

  return { messages, isLoading, error, pinnedStory, send, pin, unpin, clear };
}
