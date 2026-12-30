import { afterEach, describe, it, expect, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import { library } from '../src/blocks/catalog'
import { compile } from '../src/engine/compile'
import { kits } from '../src/engine/theme'
import { renderMarkdown, imageUrl } from '../src/engine/markdown'
import { highlight } from '../src/engine/highlight'
import { motionNames } from '../src/engine/registry'
import { playEntry } from '../src/engine/motion'
import SlideStage from '../src/stage/SlideStage.vue'
import { allExamples, tourDeck, tours } from '../src/studio/collection'
import { layoutCategories, layouts } from '../src/studio/layouts'
import { icons } from '../src/studio/presets'
import showcase from '../md/追光手记-ppt.md?raw'

const cleanups: (() => void)[] = []
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup()
  document.body.replaceChildren()
})

function render(name: string, raw?: string) {
  const md = raw ?? library.get(name)!.example
  const deck = compile(md, library)
  expect(deck.issues).toEqual([])
  expect(deck.pages).toHaveLength(1)
  const slide = deck.pages[0]
  const cue = ref(0)
  const warnings: string[] = []
  const app = createApp({ render: () => h(SlideStage, {
    slide, cue: cue.value, kit: kits[0], theme: kits[0].themes[0],
    reduced: true, onSeek: (n: number) => { cue.value = n },
  }) })
  app.config.warnHandler = msg => warnings.push(msg)
  const el = document.createElement('div')
  document.body.append(el)
  app.mount(el)
  cleanups.push(() => { app.unmount(); expect(warnings).toEqual([]) })
  return { el, slide, cue }
}

describe('live presentation interactions', () => {
  const album = compile(showcase, library)
  it('keeps the guided example and both exported overviews navigable', () => {
    expect(album.issues).toEqual([])
    expect(album.pages.map(page => page.cues)).toEqual([0,0,0,4,2,0,2,0,3,1,2,0])
    expect(album.pages[3].caption).toBe('到冰湖去')
    for (const mode of ['catalog', 'layouts'] as const) {
      const pages = tourDeck(mode).pages
      expect(pages.map(p => p.caption)).toEqual(tours[mode].map(d => d.title))
      expect(pages.every(p => !p.title)).toBe(true)
    }
  })

  it.each(['chart','donut','radar'])('keeps %s clicks, forward and rewind in sync without seeking on hover', async name => {
    const { el, cue, slide } = render(name, ':::' + name + ' {advance: step}\n- A | 10\n- B | 20\n- C | 30\n:::')
    const points = [...el.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')]
    expect(slide.cues).toBe(2)
    expect(points).toHaveLength(3)
    points[1].dispatchEvent(new Event('pointerenter'))
    points[2].focus()
    await nextTick()
    expect(cue.value).toBe(0)
    expect(points[0].getAttribute('aria-pressed')).toBe('true')
    points[2].click()
    await nextTick()
    expect(cue.value).toBe(2)
    expect(points[2].getAttribute('aria-pressed')).toBe('true')
    cue.value--
    await nextTick()
    expect(points[1].getAttribute('aria-pressed')).toBe('true')
    expect(el.querySelectorAll('[aria-pressed=true]')).toHaveLength(1)
  })

  it('ignores invalid slices and retains free chart exploration', async () => {
    const { slide, el } = render('donut', ':::donut {advance: step}\n- A | 0\n- B | 2\n- C | -1\n- D | 3\n:::')
    expect(slide.cues).toBe(1)
    expect(el.querySelectorAll('.disc circle')).toHaveLength(2)
    const free = render('chart', ':::chart\n- A | 15\n- B | 21\n:::')
    const last = free.el.querySelectorAll('button.point')[1]
    last.dispatchEvent(new Event('pointerenter'))
    await nextTick()
    expect(last.getAttribute('aria-pressed')).toBe('true')
    expect(free.slide.cues).toBe(0)
  })

  it.each(['bar','line'])('makes %s targets continuous and keeps both ends inside the plot', type => {
    const { el } = render('chart', ':::chart {type: '+type+'}\n- A | 1\n- B | 3\n- C | 2\n:::')
    const cells = el.querySelectorAll<HTMLElement>('.point')
    let edge = 0
    for (const cell of cells) {
      expect(parseFloat(cell.style.left)).toBeCloseTo(edge)
      edge += parseFloat(cell.style.width)
    }
    expect(edge).toBeCloseTo(100)
    expect(cells[0].style.getPropertyValue('--marker')).toBe(type === 'bar' ? '50%' : '0%')
    expect(parseFloat(cells[2].style.getPropertyValue('--marker'))).toBeCloseTo(type === 'bar' ? 50 : 100)
  })

  it('matches selections by first-column label across sorted data and isolates a second stage', async () => {
    const first = render('grid', album.pages[2].source)
    const second = render('grid', album.pages[2].source)
    const chosen = (root: HTMLElement) => root.querySelector('tbody [aria-pressed=true]')?.textContent
    const { el } = first
    expect(chosen(el)).toBe('湖畔线')
    el.querySelector<HTMLButtonElement>('.scatter [aria-label^="山脊线"]')!.click()
    await nextTick()
    expect(chosen(el)).toBe('山脊线')
    const time = el.querySelector<HTMLButtonElement>('th:last-child button')!
    for (const order of ['ascending','descending','none']) {
      time.click()
      await nextTick()
      expect(time.parentElement!.getAttribute('aria-sort')).toBe(order)
      expect(chosen(el)).toBe('山脊线')
    }
    const row = [...el.querySelectorAll<HTMLButtonElement>('tbody button')].find(b => b.textContent === '杉林线')!
    row.click()
    await nextTick()
    expect(el.querySelector('.scatter [aria-pressed=true]')?.getAttribute('aria-label')).toContain('杉林线')
    expect(chosen(second.el)).toBe('湖畔线')
    row.click()
    await nextTick()
    expect(chosen(el)).toBeUndefined()
  })

  it('reveals the terminal only after the last code note and hides it on rewind', async () => {
    const { el, cue } = render('grid', album.pages[8].source)
    const terminal = el.querySelector('[data-block=terminal]')!
    expect(terminal.querySelector('footer[data-dock-clearance]')).toBeTruthy()
    for (const n of [0,1,2,3,2,1,0]) {
      cue.value = n
      await nextTick()
      const line = Math.min(n, 2)
      expect(el.querySelector('.source-line.focus')?.getAttribute('data-line')).toBe(String(line + 1))
      expect(el.querySelector('.code-demo footer')?.textContent).toContain(
        ['记录照片张数','每张照片按 8 MB 计算','在终端输出总大小'][line])
      expect(terminal.hasAttribute('inert')).toBe(n < 3)
    }
  })

  it('adds one connector per correct pair, and clears it on shuffle', async () => {
    const { el } = render('matching',':::matching\n- 甲 | A\n- 乙 | B\n:::')
    const choose = async (text: string) => {
      const choice = [...el.querySelectorAll<HTMLButtonElement>('.pairs button')].find(b => b.textContent?.trim() === text)!
      choice.click()
      await nextTick()
    }
    await choose('甲')
    await choose('B')
    expect(el.querySelector('[role=status]')?.textContent).toBe('再试一次')
    expect(el.querySelector('.connections path')).toBeNull()
    await choose('A')
    expect(el.querySelector('.connections path')?.getAttribute('d')).toMatch(/^M0 25 C.+100 75$/)
    await choose('乙')
    await choose('B')
    expect(el.querySelectorAll('.connections path')).toHaveLength(2)
    el.querySelector<HTMLButtonElement>('.md-action')!.click()
    await nextTick()
    expect(el.querySelector('.connections path')).toBeNull()
  })

  it('keeps whiteboard coordinates at presentation scale and clears redo after a fresh stroke', async () => {
    const { el } = render('whiteboard')
    const paper = el.querySelector<SVGSVGElement>('.paper svg')!
    paper.setPointerCapture = vi.fn()
    paper.getBoundingClientRect = () => new DOMRect(20, 10, 400, 180)
    const pen = (name: string, x: number) => paper.dispatchEvent(Object.assign(
      new MouseEvent(name, { button: 0, clientX: x, clientY: 100 }), { pointerId: 6 }))
    const draw = async () => {
      pen('pointerdown', 120)
      pen('pointermove', 220)
      pen('lostpointercapture', 220)
      await nextTick()
    }
    const button = (label: string) => el.querySelector<HTMLButtonElement>('button[aria-label="'+label+'"]')!
    await draw()
    expect(paper.querySelector('polyline')?.getAttribute('points')).toBe('200,180 200,180 400,180')
    button('撤销笔画').click()
    await nextTick()
    expect(paper.querySelector('polyline')).toBeNull()
    button('重做笔画').click()
    await nextTick()
    expect(paper.querySelectorAll('polyline')).toHaveLength(1)
    button('撤销笔画').click()
    await nextTick()
    await draw()
    expect(button('重做笔画').disabled).toBe(true)
  })

  it('keeps parent stagger effects off child nodes with their own timing', () => {
    const { el } = render('grid', ':::grid {anim: stagger-center}\n:::card\nA\n:::\n:::card {anim: glide}\nB\n:::\n:::card {trigger: step}\nC\n:::\n:::')
    const [a,b,c] = el.querySelectorAll<HTMLElement>('[data-block=card]')
    const root = el.querySelector<HTMLElement>('[data-block=grid]')!
    const opts = { name:'stagger-center', duration:720, delay:20, active:true, reduced:false }
    playEntry(root,opts)
    expect(a.style.opacity).toBe('0')
    expect(b.style.opacity).toBe('')
    expect(c.style.opacity).toBe('')
    playEntry(root,{ ...opts, reduced:true })
    expect(a.style.opacity).toBe('')
  })
})

describe('one registry for all widgets', () => {
  it('resolves a view for each example in every palette family', () => {
    const files = import.meta.glob('../src/blocks/views/*.vue')
    expect(library.definitions).toHaveLength(100)
    expect(Object.keys(files).length).toBe(library.definitions.length)
    for (const def of library.definitions) expect(files['../src/blocks/views/' + def.name + '.vue']).toBeDefined()
    expect(kits).toHaveLength(7)
    expect(new Set(kits.flatMap(k => k.themes.map(t => t.name))).size).toBe(42)
  })

  for (const def of library.definitions) {
    it('compiles and renders ' + def.name, async () => {
      const { el } = render(def.name)
      await nextTick()
      expect(el.querySelector('[data-block="'+def.name+'"]')).toBeTruthy()
      expect(el.querySelector('.md-fallback')).toBeNull()
      expect(el.textContent?.trim().length).toBeGreaterThan(1)
      expect(el.innerHTML).not.toMatch(/NaN|Infinity|undefined/)
    })
  }
})

describe('layout gallery and guided tours', () => {
  it('keeps independent identities, view icons and distinct Markdown examples', () => {
    expect(new Set(allExamples.map(d=>d.name)).size).toBe(130)
    expect(new Set(allExamples.map(d=>d.example)).size).toBe(130)
    expect(new Set(Object.keys(icons))).toEqual(new Set(tours.catalog.map(d=>d.name)))
    expect(layoutCategories).toHaveLength(6)
    expect(layouts).toHaveLength(30)
    for (const mode of ['catalog','layouts'] as const) {
      const deck = tourDeck(mode)
      expect(deck.issues).toEqual([])
      expect(deck.pages.map(p=>p.caption)).toEqual(tours[mode].map(i=>i.title))
    }
  })
  for (const layout of layouts) {
    it('compiles and renders '+layout.name, async () => {
      const { el } = render(layout.name,layout.example)
      await nextTick()
      expect(el.querySelectorAll('[data-block]').length).toBeGreaterThan(1)
      expect(el.querySelector('.md-fallback')).toBeNull()
      expect(el.innerHTML).not.toMatch(/NaN|Infinity|undefined/)
    })
  }
})

it('keeps incomplete Markdown editable without non-finite values or failed views', async () => {
  const problems:string[] = []
  for (const def of library.definitions) {
    for (const line of ['', '- 第一项']) {
      const raw = [':::'+def.name,def.body==='panels'?'#### 第一栏':'',line,':::'].join('\n')
      try {
        const {el} = render(def.name,raw)
        await nextTick()
        const match = el.innerHTML.match(/.{0,26}(?:NaN|Infinity|undefined).{0,24}/)
        if (match) problems.push(def.name+' '+line+' '+match[0])
      } catch(e) { problems.push(def.name+' '+line+' '+String(e).slice(0,95)) }
    }
  }
  expect(problems).toEqual([])
})

it('updates all subscribers in this slide without touching a sibling preview', async () => {
  const a = render('slider')
  const b = render('slider')
  const slider = a.el.querySelector('input')!
  slider.value = '80'
  slider.dispatchEvent(new Event('input'))
  await nextTick()
  expect(a.el.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')).toBe('80')
  expect(a.el.querySelector('.metric-value')?.textContent).toContain('120')
  expect(b.el.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')).toBe('64')
})

it('gives answer feedback, resets, and keeps quiz interaction out of navigation', async () => {
  const { el, cue } = render('quiz')
  const buttons = el.querySelectorAll('button')
  buttons[0].click()
  await nextTick()
  expect(el.querySelector('[role=status]')?.textContent).toContain('再想')
  buttons[1].click()
  await nextTick()
  expect(el.querySelector('[role=status]')?.textContent).toContain('回答正确')
  buttons[buttons.length - 1].click()
  await nextTick()
  expect(el.querySelector('[aria-pressed=true]')).toBeNull()
  expect(cue.value).toBe(0)
})

it('changes tabs and isolates a nested panel timeline', async () => {
  const { el, cue } = render('tabs', ':::tabs\n#### 一\nX\n#### 二\n:::reveal\nY\n:::\n:::')
  el.querySelectorAll<HTMLButtonElement>('[role=tab]')[1].click()
  await nextTick()
  expect(el.querySelector('[role=tabpanel]:not([hidden])')?.textContent).toContain('Y')
  el.querySelector<HTMLButtonElement>('.front')!.click()
  await nextTick()
  expect(el.querySelector('.turned')).toBeTruthy()
  expect(cue.value).toBe(0)
})

it('synchronizes the code focus and terminal with the presenter', async () => {
  const { el, cue, slide } = render('code-focus')
  expect(slide.cues).toBe(2)
  expect(el.querySelectorAll('.focus')).toHaveLength(1)
  el.querySelector<HTMLButtonElement>('[aria-label=下一步]')!.click()
  await nextTick()
  expect(cue.value).toBe(1)
  expect(el.querySelectorAll('.focus')).toHaveLength(3)
  const terminal = render('terminal')
  expect(terminal.el.textContent).not.toContain('npm install')
  terminal.cue.value++
  await nextTick()
  expect(terminal.el.textContent).toContain('npm install')
})

it('escapes executable content, preserves code and provides a plain fallback language', async () => {
  const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
  try {
    const html = renderMarkdown('<script>1</script><img src="ok.png" onerror="bad()"><iframe></iframe>\n\n**text**')
    expect(html).not.toMatch(/<script|onerror|<iframe/)
    expect(html).toContain('<strong>text</strong>')
    expect(imageUrl('javascript:foo')).toBe('')
    expect((await highlight('const n = 4', 'javascript'))[0].length).toBeGreaterThan(1)
    expect((await highlight('<T>', 'unknown'))[0][0].content).toBe('<T>')
  } finally { log.mockRestore() }
})

function press(el: HTMLElement, label: string) {
  const button = [...el.querySelectorAll('button')].find(b => b.getAttribute('aria-label')===label || b.textContent?.trim()===label)
  expect(button, label).toBeDefined()
  button!.click()
}
function changeRange(el: HTMLElement, label: string, value: number) {
  const range = el.querySelector<HTMLInputElement>('input[aria-label="'+label+'"]')!
  range.value = String(value)
  range.dispatchEvent(new Event('input'))
}

it('synchronizes sibling sliders, counters and progress and snaps off-step initial values',async()=>{
  const { el } = render('slider', [
    ':::progress {bind: seats}', ':::',
    ':::slider {title: 已预订, bind: seats, max: 20, step: 5, value: 8}', ':::',
    ':::counter {bind: seats, max: 20, step: 5}', ':::',
  ].join('\n'))
  const read = () => el.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')
  expect(read()).toBe('10')
  const portion = () => el.querySelector('input')!.style.getPropertyValue('--portion')
  expect(portion()).toBe('50%')
  press(el,'增加 5')
  await nextTick()
  expect(el.querySelector('input')!.value).toBe('15')
  expect(portion()).toBe('75%')
  expect(read()).toBe('15')
  changeRange(el,'已预订',20)
  await nextTick()
  expect(el.querySelector<HTMLButtonElement>('button[aria-label="增加 5"]')!.disabled).toBe(true)
  expect(read()).toBe('20')
  const sample = render('counter').el
  press(sample,'增加 1')
  await nextTick()
  expect(sample.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('35')
})

it('keeps the logic gate, wires and truth table in sync',async()=>{
  const { el } = render('logic')
  const result = () => el.querySelector('output')!.textContent
  expect(result()).toBe('Y · 1')
  press(el,'B · 0')
  await nextTick()
  expect(result()).toBe('Y · 0')
  expect(el.querySelector('.truth [aria-pressed=true]')!.textContent).toBe('110')
  press(el,'与门')
  await nextTick()
  expect(result()).toBe('Y · 1')
  expect(el.querySelectorAll('path.on')).toHaveLength(3)
  expect(el.querySelector('.truth [aria-pressed=true]')!.textContent).toBe('111')
})

it('clamps the numerator and reduces the resulting fraction',async()=>{
  const { el } = render('fraction')
  changeRange(el,'分子',6)
  await nextTick()
  expect(el.textContent).toContain('3 / 4')
  changeRange(el,'分母',4)
  await nextTick()
  expect(el.querySelector('svg[aria-label]')!.getAttribute('aria-label')).toBe('4/4')
  expect(el.querySelectorAll('path.filled')).toHaveLength(4)
  expect(el.textContent).toContain('1 / 1')
})

it('handles a decimal expression, zero division and recovery in the calculator',async()=>{
  const { el } = render('calculator')
  for (const key of '0.1+0.2=') press(el,key)
  await nextTick()
  expect(el.querySelector('output')?.textContent).toBe('0.3')
    expect(el.querySelector('.readout small')?.textContent).toBe('0.1 + 0.2 =')
    expect(el.querySelector('.screen')).toBeNull()
  for (const key of '÷0=') press(el,key)
  await nextTick()
  expect(el.querySelector('output')?.textContent).toBe('错误')
  press(el,'清零')
  await nextTick()
  expect(el.querySelector('output')?.textContent).toBe('0')
})

it('reports overspending, then restores allocations',async()=>{
  const { el } = render('budget',':::budget {target: 100}\n- 设备 | 30\n- 场地 | 50\n:::')
  changeRange(el,'场地',100)
  await nextTick()
  expect(el.querySelector('output')?.textContent).toContain('超支 30')
  press(el,'还原')
  await nextTick()
  expect(el.querySelector('output')?.textContent).toContain('剩余 20')
})

it('marks leap day and filters dates outside the given month',async()=>{
  const { el } = render('calendar',':::calendar {year: 2024, month: 2}\n- 29 | 上课\n- 30 | 错误日期\n:::')
  expect(el.querySelectorAll('.days button')).toHaveLength(29)
  expect(el.querySelector('.days button')?.getAttribute('style')).toContain('grid-column-start: 4')
  expect(el.textContent).toContain('上课')
  expect(el.textContent).not.toContain('错误日期')
  press(el,'1 日，0 项活动')
  await nextTick()
  expect(el.textContent).toContain('当天无安排')
})

it('keeps independent siblings visible while reserving a step for explicit reveals',async()=>{
  const {el,cue,slide} = render('steps',':::steps\n- 一\n- 二\n:::\n:::card\n常驻\n:::\n:::metric {trigger: step}\n:::')
  expect(slide.cues).toBe(2)
  expect(el.querySelectorAll('.is-waiting')).toHaveLength(1)
  expect(el.querySelector('[data-block=metric]')?.hasAttribute('inert')).toBe(true)
  cue.value=2
  await nextTick()
  expect(el.querySelector('.is-waiting')).toBeNull()
  cue.value=0
  await nextTick()
  expect(el.querySelector('.is-waiting')?.getAttribute('data-block')).toBe('metric')
})

it('tokenizes ordinary fenced code as text without removing literal markers or interpreting markup', async () => {
  const source = ['const html = "</script>"', '[TOC]', '---', ':::grid'].join('\n')
  const { el } = render('raw','## 示例\n```javascript\n'+source+'\n```')
  const code = el.querySelector('pre > code[data-code-language]')!
  await vi.waitFor(()=>expect(code.querySelector('span[style]')).toBeTruthy())
  expect(code.textContent?.trim()).toBe(source)
  expect(el.querySelector('script')).toBeNull()
  expect(renderMarkdown('<span class="studio" style="color:red">文字</span>')).not.toMatch(/class=|style=/)
})

it('interrupts all 28 entrance presets cleanly and honors reduced motion', () => {
  const el = document.createElement('div')
  document.body.append(el)
  el.innerHTML = '<div data-stagger><i></i><i></i></div>'
  const entries = Object.keys(motionNames).filter(name=>name!=='none')
  expect(entries).toHaveLength(28)
  for(const name of entries) {
    const target = name.startsWith('stagger-') ? el.querySelector('i')! : el
    const motion = {name,duration:900,delay:20,reduced:false,active:true}
    playEntry(el,motion)
    expect(target.style.opacity,name).toBe('0')
    playEntry(el,{...motion,reduced:true})
    expect(target.style.opacity,name).toBe('')
    expect(target.style.transform,name).toBe('')
    expect(target.style.clipPath,name).toBe('')
    expect(target.style.filter,name).toBe('')
  }
})

it('runs the examples through their buttons, range endpoints and final cue', async () => {
  const missingNames: string[] = []
  const brokenStates: string[] = []
  let controls = 0
  for (const def of library.definitions) {
    const { el, slide, cue } = render(def.name)
    const check = () => {
      if (cue.value<0 || cue.value>slide.cues || /NaN|Infinity|undefined/.test(el.innerHTML))
        brokenStates.push(def.name)
    }
    for (const button of el.querySelectorAll('button')) {
      if (!button.textContent?.trim() && !button.getAttribute('aria-label') && !button.title &&
        !button.getAttribute('aria-labelledby')) missingNames.push(def.name)
      if (!button.isConnected || button.disabled || button.closest('[inert],[hidden],dialog:not([open])')) continue
      // Opening a native dialog and writing to the system clipboard require a browser.
      if (def.name==='photo' || /复制/.test(button.textContent ?? '')) continue
      button.click()
      controls++
      await nextTick()
      check()
    }
    for (const input of el.querySelectorAll<HTMLInputElement>('input[type=range]')) {
      if(input.disabled) continue
      for(const value of [input.min || '0',input.max || '100']) {
        input.value=value
        input.dispatchEvent(new Event('input',{bubbles:true}))
        controls++
        await nextTick()
        check()
      }
    }
    cue.value=slide.cues
    await nextTick()
    check()
  }
  expect([...new Set(missingNames)]).toEqual([])
  expect([...new Set(brokenStates)]).toEqual([])
  expect(controls).toBeGreaterThan(200)
},15000)
