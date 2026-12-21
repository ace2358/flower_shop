/** Minimal Lexical JSON builders for seed content. */

type TextNode = {
  type: 'text'
  text: string
  format: number
  detail: number
  mode: 'normal'
  style: string
  version: 1
}

const text = (value: string, bold = false): TextNode => ({
  type: 'text',
  text: value,
  format: bold ? 1 : 0,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

const block = (type: 'paragraph' | 'heading', children: TextNode[], tag?: 'h1' | 'h2' | 'h3') => ({
  type,
  ...(tag ? { tag } : {}),
  children,
  direction: 'ltr' as const,
  format: '' as const,
  indent: 0,
  version: 1,
  ...(type === 'paragraph' ? { textFormat: 0, textStyle: '' } : {}),
})

export const paragraph = (value: string) => block('paragraph', [text(value)])
export const heading = (value: string, tag: 'h1' | 'h2' | 'h3' = 'h2') =>
  block('heading', [text(value)], tag)

export function richText(...nodes: ReturnType<typeof block>[]) {
  return {
    root: {
      type: 'root',
      children: nodes,
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  }
}
