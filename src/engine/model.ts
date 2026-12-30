/** Serializable document model. No Vue instances, DOM references or animation state. */
export type Options = Record<string, string>
export type Issue = { line: number; message: string }

export interface TextNode {
  kind: 'markdown'
  text: string
  line: number
}

export interface BlockNode {
  kind: 'component'
  name: string
  line: number
  endLine: number
  /** Author-provided values, kept verbatim for round trips through the inspector. */
  attrs: Options
  /** Validated values including defaults. */
  props: Options
  children: DocNode[]
  panels: Panel[]
  /** First presentation cue and number of incremental advances owned by this block. */
  start: number
  count: number
}

export type DocNode = TextNode | BlockNode
export const isDemoTrack = (n: BlockNode) =>
  (n.name === 'steps' || n.name === 'code-focus') && !!n.props.sync && n.start >= 0 && n.count > 0

export interface Panel { title: string; children: DocNode[] }

export interface Slide {
  title: string
  /** Optional navigation label, not displayed inside the slide. */
  caption?: string
  level: number
  line: number
  options: Options
  nodes: DocNode[]
  cues: number
  source: string
}

export interface Deck {
  pages: Slide[]
  issues: Issue[]
}

export type Field =
  | { type: 'text'; label: string; initial: string; placeholder?: string }
  | { type: 'range'; label: string; initial: number; min: number; max: number; unit?: string; step?: number }
  | { type: 'select'; label: string; initial: string; choices: Record<string, string> }

export interface Definition {
  name: string
  title: string
  group: string
  description: string
  fields: Record<string, Field>
  example: string
  /** Only containers accept nested blocks. Panels use internal headings as labels. */
  body?: 'container' | 'panels' | 'raw' | 'list'
  countCues?: (block: BlockNode) => number
}

export const numberIn = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Number(value)
  return Number.isFinite(n) && String(value).trim() ? Math.max(min, Math.min(max, n)) : fallback
}

export function bodyOf(block: BlockNode) {
  return block.children.filter(n => n.kind === 'markdown').map(n => n.text).join('\n').trim()
}

export function itemsOf(block: BlockNode) {
  return bodyOf(block).split('\n')
    .map(line => line.trim().replace(/^(?:[-+*]|\d+[.)])\s+/, ''))
    .filter(Boolean)
}

export function splitLabel(text: string): [string, string] {
  const match = text.match(/^(.+?)(?:\s+\|\s+|\s*：\s*|:\s+|\s+—\s+)(.*)$/)
  return match ? [match[1].trim(), match[2].trim()] : [text, '']
}

export function walkNodes(nodes: DocNode[], visit: (block: BlockNode) => void) {
  for (const node of nodes) {
    if (node.kind !== 'component') continue
    visit(node)
    walkNodes(node.children, visit)
    for (const panel of node.panels) walkNodes(panel.children, visit)
  }
}
