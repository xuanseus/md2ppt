import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import { usePalette } from '../src/engine/theme'
import type { Deck } from '../src/engine/model'
import Studio from '../src/studio/Studio.vue'

let unmount: (() => void) | undefined
afterEach(()=>{
  unmount?.()
  unmount = undefined
  document.body.replaceChildren()
  sessionStorage.clear()
  localStorage.removeItem('md2ppt-appearance')
  localStorage.removeItem('md2ppt-opaque')
  vi.unstubAllGlobals()
})

const waitUpdate = async () => { await nextTick(); await nextTick() }
const project = '# 开场 {layout: cover}\n\n---\n\n## 正文\n内容\n\n---\n\n## 收尾\n结束'

async function openWorkbench(name = 'project', first = 1, width = 1280) {
  vi.stubGlobal('innerWidth',width)
  const page = ref(first)
  const selected = ref(name)
  const preview = vi.fn<(deck:Deck, page:number)=>void>()
  const openLibrary = vi.fn()
  const warnings: string[] = []
  const app = createApp({
    setup(){
      const palette = usePalette()
      return ()=>h(Studio, {
        project:'示例-ppt', projectSource:project, projectPage:page.value, name:selected.value, palette,
        reduced:true, visible:true, onProjectPage:index=>{page.value=index},
        onSelect:id=>{selected.value=id}, onPreview:preview, onLibrary:openLibrary,
      })
    },
  })
  app.config.warnHandler = msg=>warnings.push(msg)
  const host = document.createElement('div')
  document.body.append(host)
  app.mount(host)
  unmount = ()=>{app.unmount();expect(warnings).toEqual([])}
  await waitUpdate()
  const source = host.querySelector('textarea')!
  const stage = () => host.querySelector('.preview-frame article')!
  const button = async (label:string) => {
    const btn = [...host.querySelectorAll('button')].find(el=>el.getAttribute('aria-label')===label || el.textContent?.trim()===label)
    expect(btn,label).toBeDefined()
    expect(btn!.disabled).toBe(false)
    btn!.click()
    await waitUpdate()
  }
  const choose = async (label:string,value:string)=>{
    const select = host.querySelector<HTMLSelectElement>('select[aria-label="'+label+'"]')!
    select.value=value
    select.dispatchEvent(new Event('change',{bubbles:true}))
    await waitUpdate()
  }
  return {host,page,preview,stage,source,button,choose,openLibrary}
}

it.each([1280, 390])('opens the library directly from workspace navigation at %ipx', async width=>{
  const {host, button, openLibrary} = await openWorkbench('bento', 0, width)
  const entry = host.querySelector('nav[aria-label="工作区"] button')
  expect(entry?.textContent?.trim()).toBe('文稿库')
  await button('文稿库')
  expect(openLibrary).toHaveBeenCalledTimes(1)
})

it('keeps editor appearance separate from the deck, selection and unsaved Markdown',async()=>{
  const {host,stage,source,button}=await openWorkbench('bento')
  const workbench=host.querySelector<HTMLElement>('.studio')!
  const theme=stage().getAttribute('data-theme')
  const initial=source.value
  await button('深色')
  expect(workbench.dataset.skin).toBe('dark')
  expect(localStorage.getItem('md2ppt-appearance')).toBe('dark')
  await button('减少透明度')
  expect(workbench.hasAttribute('data-opaque')).toBe(true)
  expect(localStorage.getItem('md2ppt-opaque')).toBe('true')
  await button('减少透明度')
  expect(workbench.hasAttribute('data-opaque')).toBe(false)
  await button('浅色')
  expect(workbench.dataset.skin).toBe('light')
  expect((stage() as HTMLElement).style.colorScheme).toBe('dark')
  expect(stage().getAttribute('data-theme')).toBe(theme)
  expect(source.value).toBe(initial)
  expect(host.querySelector<HTMLButtonElement>('[aria-label="撤销编辑"]')?.disabled).toBe(true)
})

it('responds to system appearance changes only when following the system',async()=>{
  const scheme=Object.assign(new EventTarget(),{matches:false})
  const other=Object.assign(new EventTarget(),{matches:false})
  vi.stubGlobal('matchMedia',(query:string)=>query.includes('prefers-color-scheme') ? scheme : other)
  const {host,button}=await openWorkbench('bento')
  const editor=host.querySelector<HTMLElement>('.studio')!
  expect(editor.dataset.skin).toBe('light')
  scheme.matches=true
  scheme.dispatchEvent(new Event('change'))
  await waitUpdate()
  expect(editor.dataset.skin).toBe('dark')
  await button('深色')
  scheme.matches=false
  scheme.dispatchEvent(new Event('change'))
  await waitUpdate()
  expect(editor.dataset.skin).toBe('dark')
  await button('跟随系统')
  expect(editor.dataset.skin).toBe('light')
})

it('returns from an empty component search with a single action and keeps focus in search',async()=>{
  const {host,button}=await openWorkbench('bento')
  const search=host.querySelector<HTMLInputElement>('[aria-label="搜索组件"]')!
  search.value='没有这种组件xyz'
  search.dispatchEvent(new Event('input',{bubbles:true}))
  await waitUpdate()
  expect(host.querySelectorAll('.nav-item')).toHaveLength(0)
  await button('查看全部组件')
  expect(host.querySelectorAll('.nav-item')).toHaveLength(100)
  expect(document.activeElement).toBe(search)
  expect(search.value).toBe('')
})

it('edits a copy, inserts a lesson, restores the earlier slide, and previews the redo from its own page',async()=>{
  const {page,source,stage,button,preview,choose} = await openWorkbench()
  expect(source.value).toBe(project)
  expect(stage().querySelector('h1')?.textContent).toBe('正文')
  await choose('页面背景','orbit')
  expect(stage().getAttribute('data-scene')).toBe('orbit')
  await button('布局库')
  await button('随堂练习')
  expect(page.value).toBe(2)
  expect(stage().querySelector('[data-block=quiz]')).toBeTruthy()
  expect(source.value.indexOf(':::grid')).toBeLessThan(source.value.indexOf('## 收尾'))
  await choose('预览页面','3')
  expect(stage().querySelector('h1')?.textContent).toBe('收尾')
  await button('撤销编辑')
  expect(page.value).toBe(1)
  expect(stage().querySelector('h1')?.textContent).toBe('正文')
  expect(source.value.slice(0,source.selectionStart)).toMatch(/正文 \{scene: orbit\}$/)
  await button('重做编辑')
  expect(page.value).toBe(3)
  await choose('预览页面','2')
  await button('放映预览')
  const [deck, index] = preview.mock.calls[0]
  expect(index).toBe(2)
  expect(deck.pages).toHaveLength(4)
  expect(deck.pages[index].cues).toBe(1)
  expect(deck.issues).toEqual([])
  await button('放映副本')
  expect(preview.mock.calls[1][1]).toBe(0)
  expect(preview.mock.calls[1][0]).toBe(deck)
  await button('重置')
  expect(source.value).toBe(project)
  expect(page.value).toBe(0)
})

it('connects preview clicks, source selection, inspector spans and automatic placement',async()=>{
  const {host,stage,source,button} = await openWorkbench('bento',0)
  const chart = stage().querySelector<HTMLElement>('[data-block=chart] h3')!
  chart.click()
  await waitUpdate()
  expect(host.querySelector('.code-row.selected-line')?.textContent).toContain(':::chart')
  const width = host.querySelector<HTMLInputElement>('input[aria-label="占用列数"]')!
  expect([width.value,width.max]).toEqual(['2','4'])
  width.value='1'
  width.dispatchEvent(new Event('input',{bubbles:true}))
  await waitUpdate()
  expect(source.value).toContain('span: 1')
  await button('恢复自动排布')
  expect(source.value).not.toContain('span: 1')
  expect(width.value).toBe('2')
  const offset = source.value.indexOf('徒步里程')
  source.setSelectionRange(offset,offset)
  source.dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowDown'}))
  await waitUpdate()
  expect(host.querySelector('.code-row.selected-line')?.textContent).toContain(':::metric')
})

it('does not overwrite a project when switching back to examples and restores an edited copy',async()=>{
  const {source,page,button,stage} = await openWorkbench()
  await button('进度指示')
  expect(stage().querySelector('[role=progressbar]')).toBeTruthy()
  expect(page.value).toBe(1)
  const draft = source.value
  expect(draft).toContain(':::progress')
  await button('返回示例')
  expect(source.value).toMatch(/^:::bento/)
  await button('编辑项目副本')
  expect(source.value).toBe(draft)
  await button('撤销编辑')
  expect(source.value).toBe(project)
})
