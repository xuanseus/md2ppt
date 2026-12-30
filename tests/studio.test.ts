import { afterEach, describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { library } from '../src/blocks/catalog'
import { compile } from '../src/engine/compile'
import { gridPlacement } from '../src/engine/layout'
import { updatePageHeader } from '../src/engine/syntax'
import { useDrafts } from '../src/studio/drafts'
import { contrast } from '../src/engine/contrast'
import { kits, themeStyle, resolveScene } from '../src/engine/theme'
import { allExamples, insertSnippet, locateSourceLine, matches } from '../src/studio/collection'
import { quartile, treemap, waterfall } from '../src/blocks/geometry'
import { walkNodes, type BlockNode } from '../src/engine/model'
import demo from '../md/components-ppt.md?raw'
import traditional from './fixtures/legacy.md?raw'

const parse = (text: string) => compile(text,library)
afterEach(() => sessionStorage.clear())
describe('composer', () => {
  it('uses actual adaptive Bento spans in the inspector, including nested and page grids', () => {
    const slide = parse(library.get('bento')!.example).pages[0]
    const all: BlockNode[] = []
    walkNodes(slide.nodes,b=>all.push(b))
    expect(gridPlacement(slide,all[0],all)).toBeUndefined()
    expect(gridPlacement(slide,all[1],all)).toEqual({cols:4,span:'2',rows:'2'})
    expect(gridPlacement(slide,all[2],all)).toEqual({cols:4,span:'2',rows:'1'})
    expect(gridPlacement(slide,all[3],all)).toEqual({cols:4,span:'1',rows:'1'})
    const page = parse('# 标题 {layout: grid, cols: 3}\n:::card {span: 5, rows: 2}\n:::').pages[0]
    const card = page.nodes[0] as BlockNode
    expect(gridPlacement(page,card,[card])).toEqual({cols:3,span:'3',rows:'2'})
  })
  it('restores a session draft and isolates undo and redo per example', () => {
    const current = ref({ name: 'a', example: 'one' })
    const draft = useDrafts(() => current.value)
    draft.write('onem','typing')
    draft.write('onemore','typing')
    draft.write('onemore\ntest')
    expect(draft.canUndo.value).toBe(true)
    draft.travel('undo')
    expect(draft.source.value).toBe('onemore')
    current.value = {name:'b',example:'two'}
    expect(draft.source.value).toBe('two')
    expect(draft.canUndo.value).toBe(false)
    draft.write('again')
    current.value = {name:'a',example:'one'}
    expect(draft.canRedo.value).toBe(true)
    draft.travel('redo')
    expect(useDrafts(()=>current.value).source.value).toBe('onemore\ntest')
    draft.travel('undo')
    draft.travel('undo')
    expect(draft.changed.value).toBe(false)
    draft.write('after')
    expect(draft.canRedo.value).toBe(false)
    draft.write('one')
    expect(useDrafts(()=>current.value).source.value).toBe('one')
    draft.travel('undo')
    expect(draft.source.value).toBe('after')
  })

  it('refreshes an untouched project, preserves edits across a source update and makes reset reversible',()=>{
    const project = ref({name:'project:讲义',example:'# 首版'})
    const draft = useDrafts(()=>project.value)
    expect(draft.source.value).toBe('# 首版')
    project.value = {...project.value,example:'# 新版'}
    expect(draft.source.value).toBe('# 新版')
    draft.write('# 浏览器内修改')
    project.value = {...project.value,example:'# 文件再次更新'}
    expect(draft.source.value).toBe('# 浏览器内修改')
    expect(draft.diverged.value).toBe(true)
    draft.write(project.value.example)
    expect(draft.diverged.value).toBe(false)
    expect(draft.changed.value).toBe(false)
    draft.travel('undo')
    expect(draft.source.value).toBe('# 浏览器内修改')
    expect(useDrafts(()=>project.value).source.value).toBe('# 浏览器内修改')
    expect(useDrafts(()=>({ name:'project:其他文稿',example:'原文'})).source.value).toBe('原文')
  })

  it('restores the page, cue, selected component and typing caret with history',()=>{
    const mark = {page:5,cue:2,line:42}
    const draft = useDrafts(()=>({name:'project:test',example:'Before'}),()=>({...mark}))
    draft.write('After','typing',4)
    Object.assign(mark,{page:6,cue:0,line:64})
    expect(draft.travel('undo',7)).toEqual({page:5,cue:2,line:42,caret:4})
    expect(draft.travel('redo')).toEqual({page:6,cue:0,line:64,caret:7})
  })

  it('changes a single page heading, preserving labels, other options and all body lines',()=>{
    const input = '# 封面\n---\n## 标题 {layout: content} {label: "一，二", anim: fade-in-up}\n**演示**\n---\n# 结束'
    const changed = updatePageHeader(updatePageHeader(input,3,'scene','orbit'),3,'title','新标题')
    expect(changed.split('\n').filter((_,i)=>i!==2)).toEqual(input.split('\n').filter((_,i)=>i!==2))
    expect(changed).toContain('anim: fade-in-up')
    const { pages,issues } = parse(changed)
    expect(issues).toEqual([])
    expect(pages[1]).toMatchObject({ title:'新标题',options:{layout:'content',scene:'orbit',label:'一，二',anim:'fade-up'} })
    expect(updatePageHeader(changed,3,'scene','')).not.toContain('orbit')
    expect(updatePageHeader(changed,3,'title','  ')).toBe(changed)
    expect(updatePageHeader(changed,4,'layout','bento')).toBe(changed)
  })

  it('keeps the following slide separate after setting a layout on an undecorated heading',()=>{
    const input = '# 首页\n副标题\n\n## 第二页\n正文'
    const changed = updatePageHeader(input,1,'layout','cover',parse(input).pages[1])
    expect(parse(changed).pages.map(page=>page.title)).toEqual(['首页','第二页'])
    expect(changed).toContain('---')
  })

  it('preserves Markdown columns alongside newly appended interactive content',()=>{
    const source = '## 两地对比 {layout: two-column}\n**甲地**\n- 天晴\n\n**乙地**\n- 小雨'
    const mixed = insertSnippet(source,library.get('slider')!.example,'current',0,parse(source),0)
    const {pages,issues} = parse(mixed.text)
    expect(issues).toEqual([])
    expect(pages[0].nodes.slice(0,2)).toEqual(parse(source).pages[0].nodes)
    expect(pages[0].nodes[2]).toMatchObject({kind:'component',name:'slider'})
    const slider = pages[0].nodes[2] as BlockNode
    expect(gridPlacement(pages[0],slider,[slider])?.span).toBe('2')
    const both = parse(mixed.text+'\n:::card\n下一步\n:::').pages[0]
    expect(gridPlacement(both,both.nodes[2] as BlockNode,[])?.span).toBe('1')
    const manual = parse(mixed.text.replace(':::slider {',':::slider {span: 1, ')).pages[0]
    expect(gridPlacement(manual,manual.nodes[2] as BlockNode,[])?.span).toBe('1')
    const body = parse('## 章节 {layout: split}\n**标题**\n\n说明\n:::card\n内容\n:::')
    expect(body.pages[0].nodes).toHaveLength(2)
  })

  it.each(['---\n\n## 后页','# 后页','---\n\n无标题后页'])('inserts a layout before %s without moving or rewriting its neighbors',next=>{
    const a = '# 首页 {layout: cover}\n副标题\n\n'+next
    const b = insertSnippet(a,library.get('grid')!.example,'after',0,parse(a),0)
    const result = parse(b.text)
    expect(result.issues).toEqual([])
    expect(result.pages).toHaveLength(3)
    expect(result.pages[0].source).toBe(parse(a).pages[0].source)
    expect(result.pages[1].line).toBe(b.line)
    expect(result.pages[2].source).toBe(parse(a).pages[1].source)
  })

  it.each(['---\n## More','## More','---\nNext'])('appends before a second slide beginning %s', next => {
    const source = '# A\n\nExample\n\n'+next
    const result = insertSnippet(source,library.get('chart')!.example,'current',0,parse(source),0)
    const deck = parse(result.text)
    expect(deck.pages).toHaveLength(2)
    expect(deck.issues).toEqual([])
    expect((deck.pages[0].nodes.at(-1) as BlockNode).name).toBe('chart')
    expect(deck.pages[1].source).toEqual(parse(source).pages[1].source)
    expect(result.text.slice(0,result.offset)).toMatch(/:::$/)
    expect(result.line).toBe(4)
  })

  it('supports nested insertion and a new page without an extra blank page', () => {
    const source = ':::grid\n:::'
    const inner = library.get('metric')!.example
    const inserted = insertSnippet(source,inner,'cursor',8,parse(source),0)
    const parent = parse(inserted.text).pages[0].nodes[0] as BlockNode
    expect((parent.children[0] as BlockNode).name).toBe('metric')
    const next = insertSnippet(inserted.text,inner,'new',2,parse(inserted.text),0)
    const deck = parse(next.text)
    expect(deck.pages).toHaveLength(2)
    expect(deck.issues).toEqual([])
    expect(deck.pages[1].line).toBe(next.line)
    expect(insertSnippet('',inner,'new',0,parse(''),0).text).toBe(inner)
  })

  it('matches directive names, categories and descriptions in combination', () => {
    const match = (s:string) => allExamples.filter(i=>matches(i,s)).map(i=>i.name)
    expect(match('GIT 分支')).toContain('git-graph')
    expect(match('课堂互动 概率')).toContain('random-test')
    expect(match('看板')).toContain('kanban')
  })

  it('follows the caret from a first slide into nested panel content and back out', () => {
    const source = '# 首页\n---\n## 第二页\n:::tabs\n#### 标签\n:::grid\n:::card\n正文\n:::\n:::\n:::'
    const doc = parse(source)
    expect(locateSourceLine(doc,1)).toEqual({page:0,line:0})
    expect(locateSourceLine(doc,3)).toEqual({page:1,line:0})
    expect(locateSourceLine(doc,8)).toEqual({page:1,line:7})
    expect(locateSourceLine(doc,10)).toEqual({page:1,line:6})
    expect(locateSourceLine(doc,11)).toEqual({page:1,line:4})
    expect(locateSourceLine(parse(''),1)).toEqual({page:0,line:0})
  })

  it.each([
    [':::grid {cols: 2}\n:::', 'cols', ':::grid {cols: 2}'],
    [':::grid\n:::chart\n- 本周 | 14\n:::\n:::', '周', ':::grid\n:::chart\n- 本周 | 14\n:::'],
    ['```md\n# 原样展示\n```\n正文', '原样', '```md\n# 原样展示\n```'],
    ['## 完整标题\n正文', '标题', '## 完整标题'],
  ])('does not split a directive, data row, code block or title at %s', (source,token,prefix) => {
    const md = library.get('progress')!.example
    const result = insertSnippet(source,md,'cursor',source.indexOf(token),parse(source),0)
    expect(result.text.startsWith(prefix+'\n'+md)).toBe(true)
    expect(parse(result.text).issues).toEqual([])
    expect(locateSourceLine(parse(result.text),result.line).line).toBe(result.line)
  })
})

it('keeps the 9-page tutorial, 15 core blocks, and the original Markdown example readable', () => {
  const {pages,issues} = parse(demo)
  expect(issues).toEqual([])
  expect(pages).toHaveLength(9)
  const blocks = new Set<string>()
  pages.forEach(page=>walkNodes(page.nodes,n=>blocks.add(n.name)))
  expect(blocks).toEqual(new Set(library.definitions.slice(0,15).map(d=>d.name)))
  const old = parse(traditional)
  expect(old.issues).toEqual([])
  expect(old.pages.length).toBeGreaterThanOrEqual(25)
  expect(old.pages[0].options.layout).toBe('cover')
  expect(old.pages.some(page=>page.options.layout==='two-column' && page.nodes.length===2)).toBe(true)
})

it('keeps chart proportions and cumulative values correct', () => {
  expect(quartile([2,4,6,10],.75)).toBe(7)
  expect(quartile([2],.5)).toBe(2)
  const numbers = [42,28,10,9,8,3,-5,0].map((value,i)=>({label:String(i),value}))
  const area = treemap(numbers)
  expect(area).toHaveLength(6)
  for (const box of area) {
    expect(box.x+box.w).toBeLessThanOrEqual(100.001)
    expect(box.y+box.h).toBeLessThanOrEqual(100.001)
    expect(box.w*box.h).toBeCloseTo(box.value*100)
  }
  expect(waterfall(numbers).at(-1)).toMatchObject({value:95,start:0,end:95,total:true})
})

it('preserves all palette accents and checks foreground contrast on each surface', () => {
  expect(contrast('#000000','#ffffff')).toBe(21)
  for(const t of kits.flatMap(k=>k.themes)) {
    const s = themeStyle(t) as Record<string,string>
    expect(s['--accent']).toBe(t.vars['--color-accent'])
    expect(contrast(s['--accent'],s['--accent-ink']),t.name).toBeGreaterThanOrEqual(4.5)
    for (const text of ['--ink','--strong','--sub']) {
      for (const bg of ['--paper','--panel']) {
        expect(contrast(s[text],s[bg]),t.name+' '+text+' '+bg).toBeGreaterThanOrEqual(4.5)
      }
    }
  }
  expect(resolveScene('beats','auto','',true)).toBe('wave')
  expect(resolveScene('beats','wave','plain',true)).toBe('plain')
  expect(resolveScene('beats','auto','unknown',false)).toBe('plain')
})
