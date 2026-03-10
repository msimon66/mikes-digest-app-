'use client';
import type { Story } from '@daily-digest/lib';

interface ChatBarProps {
  isOpen: boolean;
  onToggle: () => void;
  pinnedStory: Story | null;
  unreadCount: number;
}

export function ChatBar({ isOpen, onToggle, pinnedStory, unreadCount }: ChatBarProps) {
  if (isOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center px-4 pb-4">
      <button
        onClick={onToggle}
        className="w-full max-w-3xl flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-left transition-all hover:shadow-2xl"
        style={{ backgroundColor: '#1A3A5C' }}
      >
        <svg className="w-5 h-5 text-white/70 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>

        <span className="flex-1 text-sm text-white/60 truncate">
          {pinnedStory
            ? `Ask about: ${pinnedStory.headline.slice(0, 60)}${pinnedStory.headline.length > 60 ? '…' : ''}`
            : 'Ask anything about today\'s stories…'}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold bg-red-500 text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
          <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </div>
      </button>
    </div>
  );
}
