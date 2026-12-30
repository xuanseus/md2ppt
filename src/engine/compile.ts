import type { BlockNode, Deck, DocNode, Slide } from './model'
import { codeFence, closing, heading, opening, parseOptions, readTitle } from './syntax'
import { motionName, type Registry } from './registry'
import { groupContent } from './layout'

const MAX_DEPTH = 20

function appendText(nodes: DocNode[], line: number, text: string) {
  const tail = nodes.at(-1)
  if (tail?.kind === 'markdown') tail.text += '\n' + text
  else if (text.trim()) nodes.push({ kind: 'markdown', line, text })
}

function newSlide(line: number): Slide {
  return { line, level: 0, title: '', options: Object.create(null), nodes: [], cues: 0, source: '' }
}

/** Assign a flat timeline in reading order. Hidden tab/accordion panels own their cues locally. */
function schedule(nodes: DocNode[], registry: Registry, cursor = 0, local = false): number {
  for (const n of nodes) {
    if (n.kind === 'markdown') continue
    if (!local && n.props.trigger === 'step') cursor++
    n.start = local ? -1 : cursor
    n.count = Math.max(0, registry.get(n.name)?.countCues?.(n) ?? 0)
    if (!local) cursor += n.count
    cursor = schedule(n.children, registry, cursor, local)
    for (const panel of n.panels) schedule(panel.children, registry, 0, true)
  }
  return cursor
}

/**
 * One pass over source lines. A fence wins over directives; an open component
 * wins over slide boundaries. A malformed directive stays visible to the author.
 */
export function compile(source: string, registry: Registry): Deck {
  const lines = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  const deck: Deck = { pages: [], issues: [] }
  const stack: BlockNode[] = []
  let page = newSlide(1)
  let fence = ''
  let overflow = 0
  const warn = (line: number, message: string) => deck.issues.push({ line, message })
  const container = () => {
    const parent = stack.at(-1)
    return parent?.panels.at(-1)?.children ?? parent?.children ?? page.nodes
  }

  function commit(end: number) {
    if (page.title || page.nodes.length) {
      if (!page.level && page.nodes[0]) page.line = page.nodes[0].line
      if (page.options.caption) page.caption = page.options.caption
      groupContent(page)
      page.cues = schedule(page.nodes, registry)
      page.source = lines.slice(page.line - 1, end).join('\n').trim()
      deck.pages.push(page)
    }
    page = newSlide(end + 1)
  }

  for (const [i, line] of lines.entries()) {
    const at = i + 1
    const issue = (message: string) => warn(at, message)
    const wasFenced = !!fence
    fence = codeFence(line, fence)
    if (wasFenced || fence) {
      appendText(container(), at, line)
      continue
    }
    if (closing.test(line)) {
      if (overflow) { overflow--; continue }
      const block = stack.pop()
      if (block) {
        block.endLine = at
        if (registry.get(block.name)?.body === 'panels' && !block.panels.length)
          warn(block.line, '请用 #### 小标题划分面板')
      } else {
        issue('多余的组件结束标记 :::')
        appendText(page.nodes, at, line)
      }
      continue
    }
    const start = line.match(opening)
    if (start) {
      if (stack.length >= MAX_DEPTH) {
        if (!overflow) issue('组件最多嵌套 20 层')
        overflow++
        continue
      }
      const name = start[1].toLowerCase()
      const parent = stack.at(-1)
      if (parent && ['raw', 'list'].includes(registry.get(parent.name)?.body ?? ''))
        issue('此处不支持嵌套组件，请将示例语法放入围栏代码块')
      const attrs = parseOptions(start[2], issue)
      const props = registry.resolve(name, attrs, issue)
      const block: BlockNode = {
        kind: 'component', name, attrs, props, line: at, endLine: at,
        children: [], panels: [], start: 0, count: 0,
      }
      container().push(block)
      stack.push(block)
      continue
    }
    const h = line.match(heading)
    const parent = stack.at(-1)
    if (parent) {
      if (h && registry.get(parent.name)?.body === 'panels') {
        parent.panels.push({ title: h[2].trim(), children: [] })
      } else appendText(container(), at, line)
      continue
    }
    if (/^\[TOC\]$/i.test(line.trim())) continue
    if (/^-{3,}$/.test(line.trim())) {
      commit(i)
      page.line = at + 1
      continue
    }
    if (h) {
      const { title, options } = readTitle(h[2], issue)
      const level = h[1].length
      if (!options.layout && page.options.layout && page.level < level) {
        appendText(page.nodes, at, line)
        continue
      }
      commit(i)
      if (options.anim) options.anim = motionName(options.anim)
      Object.assign(page, { title, level, options, line: at })
      continue
    }
    if (/^\s*<(video|img)\b/i.test(line)) {
      const { title: media, options } = readTitle(line)
      if (page.nodes.length || options.layout) commit(i)
      page.options.layout = options.layout ?? 'media-hero'
      appendText(page.nodes, at, media)
      commit(at)
      continue
    }
    appendText(page.nodes, at, line)
  }

  if (fence) warn(lines.length, '代码围栏尚未关闭')
  for (const block of stack) {
    block.endLine = lines.length
    warn(block.line, '组件 ' + block.name + ' 缺少结束标记 :::')
  }
  commit(lines.length)
  return deck
}
