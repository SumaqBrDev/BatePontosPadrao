/**
 * Server-side input sanitization helpers.
 *
 * These strip active markup from user-provided strings before they reach the
 * database or API responses. They are intentionally conservative:
 *   - HTML tags are removed, not interpreted.
 *   - HTML entities for <, >, &, " and ' are escaped when escaping mode is used.
 *   - No markup is allowed; if rich text is ever needed, it must be introduced
 *     with an explicit allow-list and a dedicated parser.
 */

const HTML_TAG_RE = /<[^>]*>/g;
const CONTROL_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Removes HTML tags and control characters from a string.
 * Null/undefined are returned as null.
 */
export function stripHtml(input: unknown): string | null {
  if (input === null || input === undefined) return null;
  const str = String(input);
  return str.replace(HTML_TAG_RE, '').replace(CONTROL_RE, '').trim();
}

/**
 * Escapes HTML entities in a string (defense-in-depth for fields rendered
 * as text content). Null/undefined are returned as null.
 */
export function escapeText(input: unknown): string | null {
  if (input === null || input === undefined) return null;
  const str = String(input).replace(CONTROL_RE, '').trim();
  return escapeHtml(str);
}

/**
 * Zod transform that strips HTML tags before validation completes.
 * Use on string fields that should never contain markup.
 */
export function zStripHtml() {
  return (val: string) => stripHtml(val) ?? '';
}
