import { describe, expect, it } from 'vitest'
import { createRegistry, range } from '../src/engine/registry'
import { compile } from '../src/engine/compile'
import { formatHeader, parseOptions, readTitle, updateHeader } from '../src/engine/syntax'
import { navigate } from '../src/engine/playback'
import type { BlockNode, Definition } from '../src/engine/model'

const base = { title: '', description: '', example: '', fields: {}, group: '' }
const defs: Definition[] = [
  { ...base, name: 'grid', body: 'container', fields: { cols: range('列数', 2, 1, 6) } },
  { ...base, name: 'tabs', body: 'panels' },
  { ...base, name: 'steps', body: 'list', countCues: () => 2 },
]
const registry = createRegistry(defs)
const parse = (md: string) => compile(md, registry)

describe('document compiler', () => {
  it('keeps panel headings, nested blocks, media, rules and literal directives in the correct scope', () => {
    const source = [
      '# 封面 {layout: cover, anim: fade-in-up}', '---', '## 交互', ':::grid {cols: 2}', ':::tabs',
      '#### 甲', '<img src="./sample.png">', '---', '#### 乙', ':::steps', '- A', '- B', ':::',
      ':::', ':::','````md', '```js', ':::quiz', '---', '# 内部标题', '```', '````',
      '~~~html', '<video>', '---', '~~~', '## 结束',
    ].join('\r\n')
    const { pages, issues } = parse(source)
    expect(issues).toEqual([])
    expect(pages.map(p => p.title)).toEqual(['封面', '交互', '结束'])
    expect(pages[0].options.anim).toBe('fade-up')
    const grid = pages[1].nodes[0] as BlockNode
    const tabs = grid.children[0] as BlockNode
    expect(tabs.panels.map(p => p.title)).toEqual(['甲', '乙'])
    expect(pages[1].cues).toBe(0)
    expect((tabs.panels[1].children[0] as BlockNode).start).toBe(-1)
  })

  it('round-trips quoted parameters without evaluating their contents', () => {
    const attrs = { title: '进度, "A" {x}，说明', unit: '%', path: 'x\\y', value: '0', empty: '' }
    const serialized = formatHeader('card', attrs)
    expect(parseOptions(serialized.slice(7))).toEqual(attrs)
    expect(updateHeader('标题\n  :::card\n:::', 2, attrs)).toBe('标题\n  ' + serialized + '\n:::')
    expect(readTitle('标题 {layout: grid, cols: 3} {anim: flip}').options).toEqual({ layout: 'grid', cols: '3', anim: 'flip' })
    expect(readTitle('A {x + y}').title).toBe('A {x + y}')
  })

  it('reports malformed blocks and clamps bad values while keeping the rest visible', () => {
    const { pages, issues } = parse(':::grid {cols: 40}\n:::missing\n正文\n:::')
    expect(issues.map(i => i.line)).toEqual([1, 2, 1])
    expect((pages[0].nodes[0] as BlockNode).props.cols).toBe('6')
    expect(parse('---\n\n---').pages).toEqual([])
    expect(parse(':::grid\n'.repeat(200)).issues.length).toBeLessThan(30)
    expect(() => createRegistry([...defs, defs[0]])).toThrow()
  })

  it('isolates media and counts explicitly revealed groups in source order', () => {
    const d = parse('# 标题\n\n:::grid {trigger: step}\n:::steps\n- 1\n:::\n:::\n---\n<video src="x"></video> {layout: media-hero}')
    expect(d.pages.map(p => p.cues)).toEqual([3, 0])
    expect(d.pages[1].options.layout).toBe('media-hero')
  })
})

it('uses one reversible timeline for clicks, autoplay, keyboard and jumps', () => {
  const pages = [{ cues: 2 }, { cues: 0 }, { cues: 1 }]
  let p = { page: 0, cue: 0 }
  for (const dest of [[0,1],[0,2],[1,0],[2,0],[2,1],[2,1]]) {
    p = navigate(pages, p, 'next')
    expect([p.page, p.cue]).toEqual(dest)
  }
  for (let i = 0; i < 3; i++) p = navigate(pages, p, 'prev')
  expect(p).toEqual({ page: 0, cue: 2 })
  expect(navigate(pages, p, 'page-next')).toEqual({ page: 1, cue: 0 })
  expect(navigate(pages, p, { page: 80, cue: 15 })).toEqual({ page: 2, cue: 1 })
  expect(navigate([], p, 'next')).toEqual({ page: 0, cue: 0 })
})
