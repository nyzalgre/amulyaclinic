import "server-only";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";

marked.setOptions({ gfm: true, breaks: false });

/** Renders admin-authored markdown to sanitised HTML (no scripts, styles or inline handlers). */
export function renderMarkdown(md: string | null | undefined): string {
  if (!md) return "";
  const html = marked.parse(md, { async: false }) as string;
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "h2", "h3", "h4", "h5", "ul", "ol", "li", "strong", "em", "a", "blockquote", "br", "hr",
      "table", "thead", "tbody", "tr", "th", "td", "code", "pre"],
    ALLOWED_ATTR: ["href", "title"],
  });
  // External links open safely in a new tab.
  return clean.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer nofollow"');
}
