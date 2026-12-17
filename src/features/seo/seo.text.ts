/** Pure text helpers for titles, descriptions and URLs. No I/O. */

export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 160
export const DESCRIPTION_MIN = 140

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

/** First candidate that is non-empty after trimming, or null. */
export function firstNonEmpty(candidates: (string | null | undefined)[]): string | null {
  for (const c of candidates) {
    if (typeof c === 'string' && squash(c)) return squash(c)
  }
  return null
}

/**
 * Shorten to at most `max` characters, cutting on a word boundary when one is close and
 * adding "…". Works on whole Unicode code points, so Vietnamese diacritics are never split.
 */
export function clampText(input: string, max: number): string {
  const text = squash(input.normalize('NFC'))
  const chars = [...text]
  if (chars.length <= max) return text
  const cut = chars.slice(0, max - 1).join('')
  const lastSpace = cut.lastIndexOf(' ')
  const head = lastSpace >= Math.floor(max * 0.6) ? cut.slice(0, lastSpace) : cut
  return `${head.replace(/[\s,.;:–-]+$/u, '')}…`
}

export const clampTitle = (s: string) => clampText(s, TITLE_MAX)
export const clampDescription = (s: string) => clampText(s, DESCRIPTION_MAX)

/** "Bó hồng đỏ" + "Tiệm Hoa" → "Bó hồng đỏ | Tiệm Hoa" when it fits in 60, else just the clamped title. */
export function titleWithShopName(title: string, shopName: string): string {
  const t = squash(title)
  const shop = squash(shopName)
  if (!shop || t === shop) return clampTitle(t)
  const full = `${t} | ${shop}`
  return [...full].length <= TITLE_MAX ? full : clampTitle(t)
}

type LexicalNode = { type?: unknown; text?: unknown; children?: unknown }

const BLOCK_TYPES = new Set(['paragraph', 'heading', 'quote', 'listitem', 'linebreak'])

/** Plain text of a Lexical rich-text value (for descriptions and FAQ JSON-LD). */
export function plainTextFromLexical(value: unknown): string {
  const parts: string[] = []
  const walk = (node: LexicalNode) => {
    if (typeof node.text === 'string') parts.push(node.text)
    if (Array.isArray(node.children)) node.children.forEach((c) => walk(c as LexicalNode))
    if (typeof node.type === 'string' && BLOCK_TYPES.has(node.type)) parts.push(' ')
  }
  const root = (value as { root?: LexicalNode } | null | undefined)?.root
  if (root) walk(root)
  return squash(parts.join(''))
}

/**
 * Absolute, canonical URL: site origin + path, no query or hash, no trailing slash (the
 * root stays "https://host/"). Already-absolute URLs (e.g. R2 media) keep their own origin.
 */
export function absoluteUrl(siteUrl: string, pathOrUrl: string): string {
  const url = new URL(pathOrUrl, `${siteUrl.replace(/\/+$/, '')}/`)
  url.search = ''
  url.hash = ''
  if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, '')
  return url.toString()
}
