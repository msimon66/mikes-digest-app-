import axios from 'axios';
import type { RawArticle } from '../types';
import { truncateArticleBody } from './index';

// Known paywall/JS-only domains where extraction will fail — skip and use description
const SKIP_EXTRACTION_DOMAINS = new Set([
  'wsj.com',
  'ft.com',
  'bloomberg.com',
  'nytimes.com',
  'washingtonpost.com',
  'economist.com',
  'thetimes.co.uk',
  'telegraph.co.uk',
]);

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return '';
  }
}

// Extract clean article text from a URL using lightweight HTML parsing
// Falls back to description field if extraction fails
export async function extractArticleContent(article: RawArticle): Promise<string> {
  const domain = getDomain(article.url);

  // Skip known paywalled domains — use description fallback immediately
  if (SKIP_EXTRACTION_DOMAINS.has(domain)) {
    return buildFallbackText(article);
  }

  try {
    const html = await fetchHtml(article.url);
    const extracted = extractTextFromHtml(html);

    if (extracted && extracted.split(' ').length > 50) {
      return truncateArticleBody(extracted, 500);
    }

    return buildFallbackText(article);
  } catch {
    return buildFallbackText(article);
  }
}

async function fetchHtml(url: string): Promise<string> {
  const response = await axios.get<string>(url, {
    timeout: 8000,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (compatible; NewsDigestBot/1.0; +https://github.com/daily-digest)',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    maxContentLength: 2 * 1024 * 1024, // 2MB max
    responseType: 'text',
  });
  return response.data;
}

// Lightweight HTML-to-text extractor — avoids the jsdom/readability overhead
// on the hot path by using regex-based stripping.
function extractTextFromHtml(html: string): string {
  // Remove script, style, nav, footer, header, aside blocks
  let text = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<figure[\s\S]*?<\/figure>/gi, '');

  // Focus on likely article body containers
  const articleMatch =
    text.match(/<article[\s\S]*?<\/article>/i) ??
    text.match(/<main[\s\S]*?<\/main>/i) ??
    text.match(/class="(?:[^"]*(?:article|content|story|post|body)[^"]*)"[\s\S]*?<\/(div|section)>/i);

  if (articleMatch) {
    text = articleMatch[0];
  }

  // Strip remaining HTML tags and decode entities
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Fallback: use headline + description with a note for the LLM
function buildFallbackText(article: RawArticle): string {
  const parts = [`Headline: ${article.title}`];
  if (article.description) parts.push(`Summary: ${article.description}`);
  parts.push('Note: only partial article text available.');
  return parts.join('\n\n');
}

// Enrich a batch of articles with extracted content in parallel (with concurrency limit)
export async function enrichArticlesWithContent(
  articles: RawArticle[],
  concurrency = 3,
): Promise<RawArticle[]> {
  const results: RawArticle[] = [];

  for (let i = 0; i < articles.length; i += concurrency) {
    const batch = articles.slice(i, i + concurrency);
    const enriched = await Promise.all(
      batch.map(async article => ({
        ...article,
        content: await extractArticleContent(article),
      })),
    );
    results.push(...enriched);
  }

  return results;
}
