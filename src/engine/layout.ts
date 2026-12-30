import { numberIn, type BlockNode, type DocNode, type Options, type Slide, type TextNode } from './model'
import { codeFence } from './syntax'

export const columns = new Set(['grid','split','bento','two-column','two-asymmetric','comparison','comparison-cards','stats-grid','media-grid'])
export const pageColumns = (opts: Options) =>
  opts.layout === 'two-asymmetric' ? 2 : Math.round(numberIn(opts.cols, 1, 6, opts.layout === 'bento' ? 4 : 2))

/** Turn author-written Markdown groups into ordinary layout cells. */
export function groupContent(slide: Slide) {
  const layout = slide.options.layout
  if (!layout || !(columns.has(layout) || layout === 'two-top-bottom')) return
  // Adding a component must not merge the two existing Markdown columns.
  slide.nodes = slide.nodes.flatMap<DocNode>(node =>
    node.kind === 'markdown' ? groupText(node,layout) : [node])
}

function groupText(original: TextNode, layout: string) {
  const lines = original.text.split('\n')
  const groups: TextNode[] = []
  const paragraphs: number[] = []
  const starts: number[] = []
  let fence = ''
  for (const [i, line] of lines.entries()) {
    const inside = !!fence
    fence = codeFence(line, fence)
    if (inside || fence) continue
    if (line && i && !lines[i-1].trim()) paragraphs.push(i)
    if (layout === 'stats-grid') {
      if (line.trim()) starts.push(i)
      lines[i] = line.replace(/\|\|\|/g, '\n\n')
    } else if (layout === 'media-grid') {
      if (/^!\[.*?\]\(/.test(line)) starts.push(i)
    } else if (/^(?:\*\*.+\*\*|#{2,6}\s+.+)\s*$/.test(line)) starts.push(i)
  }
  if (!starts.length && paragraphs.length && layout !== 'media-grid') {
    starts.splice(0, starts.length, 0, ...paragraphs)
  }
  if (starts[0] !== 0) starts.unshift(0)
  for (const [i, start] of starts.entries()) {
    let text = lines.slice(start, starts[i+1]).join('\n').trim()
    // A bold heading followed immediately by prose normally becomes one
    // paragraph with a line break. Give grouped cells a distinct title row.
    if (layout.startsWith('two-') || layout.startsWith('comparison')) {
      text = text.replace(/^(\*\*.+\*\*)[ \t]*\n(?=\S)/,'$1\n\n')
    }
    if (text) groups.push({ kind: 'markdown', text, line: original.line + start })
  }
  return groups
}

/** A lone addition below paired Markdown columns gets the whole final row.
 * Explicit placement always takes precedence over this automatic arrangement. */
export function fillLastRow(slide: Slide) {
  if (!['two-column','two-asymmetric','comparison','comparison-cards'].includes(slide.options.layout)) return false
  const nodes = slide.nodes
  const cols = pageColumns(slide.options)
  return nodes.length > cols && nodes.length % cols === 1 && nodes.at(-1)?.kind === 'component' &&
    !nodes.some(n=>n.kind==='component' && (n.attrs.span || n.attrs.rows))
}

/** CSS grid uses source order so keyboard and reading order follow the author. */
export function cellStyle(node: DocNode, index: number, total: number, cols: number, bento: boolean, fillEnd = false) {
  const attrs = node.kind === 'component' ? node.attrs : {}
  const featured = bento && index === 0 && total > 1 && cols >= 2
  const lead = total === 1 ? cols : Math.ceil(cols / 2)
  const rest = Math.max(1, cols - lead)
  let width = fillEnd && index === total-1 ? cols : 1
  if (bento) {
    if (index === 0) width = lead
    else if (index === 1 || total <= 3) width = rest
    else if (total === 4 && index === 2) width = Math.ceil(rest / 2)
    else if (total === 4) width = Math.max(1, Math.floor(rest / 2))
  }
  const span = Math.round(numberIn(attrs.span, 1, cols, width))
  const rows = Math.round(numberIn(attrs.rows, 1, 4, featured && total > 2 ? 2 : 1))
  return { '--span': span, '--rows': rows }
}

/** Resolve placement from the same grid and source order that the stage uses. */
export function gridPlacement(slide: Slide, target: BlockNode, blocks: BlockNode[]) {
  const parent = blocks.find(b => (b.name === 'grid' || b.name === 'bento') && b.children.includes(target))
  if (!parent && (!columns.has(slide.options.layout) || !slide.nodes.includes(target))) return
  const cells = parent?.children ?? slide.nodes
  const cols = parent ? +parent.props.cols : pageColumns(slide.options)
  const bento = (parent?.name ?? slide.options.layout) === 'bento'
  const style = cellStyle(target,cells.indexOf(target),cells.length,cols,bento,!parent && fillLastRow(slide))
  return { cols, span: String(style['--span']), rows: String(style['--rows']) }
}

export function gridStyle(cols: number, gap: number, radius?: number) {
  return {
    '--cols': cols,
    '--cell-gap': (gap / 16) + 'em',
    ...(radius === undefined ? {} : { '--tile-radius': radius / 16 + 'em' }),
  }
}
