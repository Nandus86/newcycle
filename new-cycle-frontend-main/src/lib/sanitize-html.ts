/**
 * Minimal sanitizer to remove script/style tags and inline event handlers from HTML strings.
 * This does not aim to be a full HTML sanitizer but eliminates the most common XSS vectors
 * while we rely on the CMS for further validation.
 */
export function sanitizeHtml(input?: string | null): string {
  if (!input) return "";

  const normalized = input.replace(/rich-text-content/g, "prose-content");

  return normalized
    .replace(/<\/(script|style)>/gi, "</$1>")
    .replace(/<(script|style)([\s\S]*?)>([\s\S]*?)<\/(script|style)>/gi, "")
    .replace(/ on[a-z]+="[^"]*"/gi, "")
    .replace(/ on[a-z]+='[^']*'/gi, "");
}
