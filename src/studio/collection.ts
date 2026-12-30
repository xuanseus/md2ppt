import { library } from '../blocks/catalog'
import { layouts } from './layouts'
import { compile } from '../engine/compile'
import { walkNodes, type Deck } from '../engine/model'
import { closing, codeFence } from '../engine/syntax'

export const categories = [...new Set(library.definitions.map(def => def.group))]
export const components = categories.flatMap(group => library.definitions.filter(d => d.group === group))
export const allExamples = [...components, ...layouts.map(d => ({ ...d, group: '组合布局' }))]
export const tours = { catalog: components, layouts }
export type Tour = keyof typeof tours
export type OpenMode = 'deck' | 'demo' | 'showcase' | Tour
// Store the overview labels in the document, so a stand-alone export
// remains searchable by the same names as the studio gallery.
export const tourSource = (mode: Tour) => tours[mode].map(item =>
  '# {layout: stack, caption: ' + JSON.stringify(item.title) + '}\n\n' + item.example,
).join('\n\n---\n\n')
export const tourDeck = (mode: Tour) => compile(tourSource(mode), library)
export type Choice = (typeof allExamples)[number]
export type PickMode = 'browse' | 'layouts' | 'insert'
export const placements = { current: '追加到本页', cursor: '插入光标处', after: '本页后新建', new: '末尾新建' }
export type Placement = keyof typeof placements
export function matches(item: Choice, query: string) {
  return query.trim().toLowerCase().split(/\s+/).every(part =>
    [item.name, item.title, item.description, item.group, 'category' in item ? item.category : '']
      .join(' ').toLowerCase().includes(part))
}

const pageAt = (deck: Deck, row: number) =>
  deck.pages.reduce((page,slide,i) => slide.line <= row ? i : page, 0)

/** Source locations are one-based. Prefer the deepest matching block, including in a tab. */
export function locateSourceLine(deck: Deck, row: number) {
  const page = pageAt(deck,row)
  let line = 0
  walkNodes(deck.pages[page]?.nodes ?? [], block => {
    if (block.line <= row && row <= block.endLine && library.get(block.name)) line = block.line
  })
  return { page, line }
}

// A snippet occupies whole lines. Keep the current line intact, place it inside
// an enclosing grid, and avoid turning it into code or data for a leaf widget.
function insertionPoint(source: string, caret: number, deck: Deck) {
  const point = Math.max(0, Math.min(source.length,caret))
  const prefix = source.slice(0,point)
  const row = prefix.split('\n').length
  const lines = source.split('\n')
  const start = prefix.lastIndexOf('\n') + 1
  const text = lines[row - 1]
  const before = point === start || closing.test(text) && point < start + text.length
  let boundary = before ? row - 1 : row
  const page = deck.pages[pageAt(deck,row)]
  if (page) {
    walkNodes(page.nodes, block => {
      const kind = library.get(block.name)?.body
      if (kind !== 'container' && kind !== 'panels' && block.line <= boundary && boundary < block.endLine)
        boundary = block.endLine
    })
  }
  let fence = ''
  for (let i = 0; i < boundary; i++) fence = codeFence(lines[i],fence)
  while (fence && boundary < lines.length) fence = codeFence(lines[boundary++],fence)
  return lines.slice(0,boundary).join('\n').length
}

export function insertSnippet(source: string, snippet: string, placement: Placement,
  caret: number, deck: Deck, current: number) {
  let offset = source.length
  if (placement === 'cursor') offset = insertionPoint(source,caret,deck)
  if (placement === 'current' || placement === 'after') {
    const next = deck.pages[current + 1]
    if (next) offset = source.split('\n').slice(0,next.line-1).join('\n').length
    const end = source.slice(0,offset).match(/(?:^|\n)\s*---+\s*$/)
    if (end?.index !== undefined) offset = end.index
  }
  const before = source.slice(0,offset).trimEnd()
  const after = source.slice(offset).replace(/^(?:[ \t]*\n)+/,'')
  const newPage = placement === 'after' || placement === 'new'
  const divider = newPage && before && !/(?:^|\n)---+$/.test(before) ? '\n\n---\n\n' : before ? '\n' : ''
  const prefix = before + divider
  const suffix = newPage && after && !/^\s*---+\s*(?:\n|$)/.test(after) ? '\n\n---\n\n' : '\n'
  const text = prefix + snippet + (after ? suffix + after : '')
  return { text, offset: prefix.length + snippet.length, line: prefix.split('\n').length }
}
