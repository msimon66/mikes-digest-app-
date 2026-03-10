import type { PhilosophicalQuote } from '@daily-digest/lib';

interface PhilosophicalCloserProps {
  quote: PhilosophicalQuote;
}

export function PhilosophicalCloser({ quote }: PhilosophicalCloserProps) {
  return (
    <section
      className="rounded-2xl p-8 space-y-5"
      style={{
        background: 'linear-gradient(135deg, #1A3A5C 0%, #0D2236 100%)',
      }}
    >
      <div className="space-y-4">
        {/* Opening decorative quote mark */}
        <div className="text-6xl leading-none font-serif opacity-30 text-white select-none" style={{ fontFamily: "'Playfair Display', serif" }}>
          &ldquo;
        </div>

        {/* Quote text */}
        <blockquote
          className="text-2xl leading-relaxed italic text-white/90"
          style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem' }}
        >
          {quote.quote}
        </blockquote>

        {/* Closing decorative quote mark */}
        <div className="text-6xl leading-none font-serif opacity-30 text-white select-none text-right" style={{ fontFamily: "'Playfair Display', serif" }}>
          &rdquo;
        </div>
      </div>

      {/* Attribution */}
      <div className="border-t border-white/20 pt-4 space-y-1">
        <p className="text-sm font-semibold text-white/80">
          — {quote.philosopher}
        </p>
        <p className="text-xs text-white/50">
          {quote.era} &middot; {quote.school}
        </p>
      </div>

      {/* Context note */}
      <p className="text-sm leading-relaxed text-white/60">{quote.contextNote}</p>
    </section>
  );
}
