import { describe, expect, it } from 'vitest'
import { autoMotion } from '../src/authoring/design'
import { inspectExample } from '../src/authoring/catalog'
import { allExamples } from '../src/studio/collection'
import { library } from '../src/blocks/catalog'
import { compile } from '../src/engine/compile'
import { walkNodes, type BlockNode } from '../src/engine/model'
import { checkDeck } from '../src/export/check'

describe('skill authoring helpers',()=>{
  it('catches gallery IDs mistaken for syntax and unsupported page effects',()=>{
    expect(checkDeck('# 开场 {layout: opening, anim: spinny, transition: vault}',document).issues).toHaveLength(3)
    expect(checkDeck('# 开场 {layout: cover, anim: fade-up, transition: dissolve}',document).issues).toEqual([])
  })
  it('reports unregistered animation names on both the page and its blocks',()=>{
    const source = '# 开场 {anim: zoom-in}\n:::callout {anim: zoom-in}\n提示\n:::'
    expect(checkDeck(source,document).issues).toMatchObject([
      {line:1, message:expect.stringContaining('zoom-in')},
      {line:2, message:expect.stringContaining('zoom-in')},
    ])
  })
  it('uses the live gallery and preserves each example through repeated motion passes',()=>{
    expect(allExamples).toHaveLength(130)
    for(const entry of allExamples) {
      const {item,blocks}=inspectExample(entry.name)
      expect(item.example).toBe(entry.example)
      expect(blocks.length,entry.name).toBeGreaterThan(0)
      const once=autoMotion('# 示例 {layout: stack}\n'+entry.example)
      expect(autoMotion(once),entry.name).toBe(once)
      const parsed=compile(once,library)
      expect(parsed.issues,entry.name).toEqual([])
      expect(parsed.pages).toHaveLength(1)
      const actual = new Set<string>()
      walkNodes(parsed.pages[0].nodes,n=>actual.add(n.name))
      expect([...actual]).toEqual(blocks)
    }
  })
  it('preserves fenced syntax and the author’s choices, including explicit opt-outs',()=>{
    const fixed = '\uFEFF## 标题 {anim: none}\r\n:::tabs\r\n#### 1\r\nA\r\n#### 2\r\nB\r\n:::\r\n'
    expect(autoMotion(fixed)).toBe(fixed)
    const code='~~~md\n:::steps\n---\n# 章节\n:::\n~~~'
    const result=autoMotion('# 示例\n'+code+'\n:::steps {anim: blur, duration: 390}\n- 一\n- 二\n:::')
    expect(result).toContain(code)
    expect(result).toContain(':::steps {anim: blur, duration: 390}')
    expect(checkDeck(result,document)).toMatchObject({cues:1,pages:1,issues:[]})
  })
  it('gives a short chart a single timeline with a concluding callout and respects manual charts',()=>{
    const chart = ':::chart\n- 周一 | 2\n- 周二 | 3\n- 周三 | 5\n:::'
    const text = autoMotion('## 走势\n'+chart+'\n:::callout\n总结\n:::')
    const page = compile(text, library).pages[0]
    const [plot,conclusion]=page.nodes as BlockNode[]
    expect(plot.count).toBe(2)
    expect(conclusion.start).toBe(3)
    expect(page.cues).toBe(3)
    expect(checkDeck(autoMotion(chart.replace(':::chart',':::chart {advance: manual}')),document).cues).toBe(0)
    expect(checkDeck(autoMotion([chart,chart].join('\n')),document).cues).toBe(0)
  })
})
