import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import { library } from '../src/blocks/catalog'
import { compile } from '../src/engine/compile'
import { walkNodes } from '../src/engine/model'
import { usePalette } from '../src/engine/theme'
import * as downloads from '../src/engine/download'
import { checkDeck } from '../src/export/check'
import { planExport } from '../src/export/package'
import { tourSource } from '../src/studio/collection'
import Presenter from '../src/player/Presenter.vue'
import lesson from '../md/workshop-ppt.md?raw'

const deck = compile(lesson,library)
const cleanup: Array<()=>void> = []
afterEach(() => {
  for (const dispose of cleanup.splice(0)) dispose()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

async function show(page: number, canClose=false, source=deck) {
  const close = vi.fn()
  const change = vi.fn()
  const host = document.createElement('div')
  document.body.append(host)
  const palette = usePalette({theme:'sunset-dark',scene:'auto'})
  const app = createApp({render: () => h(Presenter, {
    deck:source, start:page-1, palette, reduced:true, canClose, title:'课堂测试', onClose:close, onPage:change,
  })})
  const warnings: string[] = []
  app.config.warnHandler = text => warnings.push(text)
  app.mount(host)
  cleanup.push(()=>{app.unmount();expect(warnings).toEqual([])})
  const step = async () => { await nextTick(); await nextTick() }
  const key = async (key:string) => {
    window.dispatchEvent(new KeyboardEvent('keydown',{ key, bubbles:true,cancelable:true }))
    await step()
  }
  const click = async (selector:string) => {
    const el = host.querySelector<HTMLElement>(selector)
    expect(el, selector).not.toBeNull()
    el!.click()
    await step()
  }
  await step()
  return {host, change, close, click, key}
}

describe('hands-on web demo',()=>{
  it('checks the published lesson with the same compiler and media collection as the offline player',()=>{
    expect(checkDeck(lesson,document)).toEqual({
      pages:12, cues:9, components:14, issues:[], paths:[],
    })
    expect(deck.pages.every(page=>page.options.design==='workshop')).toBe(true)
  })

  it('steps through the terminal instructions in order',async()=>{
    const {host,key} = await show(4)
    const command = () => host.querySelector('.terminal .current .cmd')?.textContent
    expect(command()).toContain('node --version')
    await key('ArrowRight')
    expect(command()).toContain('npm --version')
    await key('PageDown')
    expect(command()).toContain('npm ci')
    await key('ArrowRight')
    expect(command()).toContain('npm run dev')
  })

  it('keeps the demo, its acceptance test and the remote on one reversible timeline',async()=>{
    const {host,change,close,click,key} = await show(1)
    const label = () => host.querySelector('.example h2')?.textContent
    const current = () => host.querySelector('.steps [aria-current=step] .step-label')?.textContent
    expect(host.querySelector('.studio, .exit-player')).toBeNull()
    await click('.hero-body button')
    expect([current(),label()]).toEqual(['打开','Hello World'])
    await click('.example button')
    expect([current(),label()]).toEqual(['点一次','你好，世界！'])
    await key('ArrowRight')
    expect([current(),label()]).toEqual(['再点一次','Hello World'])
    await click('.example button')
    expect([current(),label()]).toEqual(['点一次','你好，世界！'])
    await key('ArrowLeft')
    expect([current(),label()]).toEqual(['打开','Hello World'])
    await click('.steps li:last-child button')
    expect([current(),label()]).toEqual(['再点一次','Hello World'])
    expect(change).toHaveBeenLastCalledWith(1)
    await key('ArrowRight')
    expect(change).toHaveBeenLastCalledWith(2)
    await click('.agenda nav button:nth-of-type(3)')
    expect(change).toHaveBeenLastCalledWith(7)
    await click('.md-return')
    expect(change).toHaveBeenLastCalledWith(2)
    await key('End')
    await click('.hero-body button')
    expect(change).toHaveBeenLastCalledWith(2)
    await key('Escape')
    expect(close).not.toHaveBeenCalled()
  })

  it('updates highlighted source and notes together, then replays the initial frame',async()=>{
    const {host,click,key,change} = await show(8)
    const focus = () => [...host.querySelectorAll<HTMLElement>('.source-line.focus')].map(x=>x.dataset.line)
    const note = () => host.querySelector('.code-demo footer')?.textContent
    const label = () => host.querySelector('.example h2')?.textContent
    expect(focus()).toEqual(['1'])
    await click('.example button')
    expect(focus()).toEqual(['3','4','5','6'])
    expect(note()).toContain('留住英文')
    expect(label()).toBe('你好，世界！')
    await click('.screen')
    expect(focus()).toEqual(['4','5','6'])
    expect(note()).toContain('英文回到标题')
    expect(label()).toBe('Hello World')
    await key('ArrowLeft')
    expect(label()).toBe('你好，世界！')
    await key('r')
    expect(label()).toBe('Hello World')
    expect(focus()).toEqual(['1'])
    await key('PageDown')
    expect(change).toHaveBeenLastCalledWith(8)
  })

  it('keeps the exercise in place through starting, pausing, resetting and finishing the countdown',async()=>{
    vi.useFakeTimers()
    try {
      const {host,click,change,key} = await show(10)
      const time = () => host.querySelector('[role=timer]')?.textContent?.replace(/\s/g,'')
      const warning = () => host.querySelector('[role=timer]')?.classList.contains('final')
      // Start by keyboard while the presenter is advancing automatically.
      await key('p')
      await click('.clock .primary')
      expect(host.querySelector('[aria-label=自动播放]')?.getAttribute('aria-pressed')).toBe('false')
      vi.advanceTimersByTime(1150)
      await nextTick()
      expect(time()).toBe('01:59')
      await click('.clock .primary')
      vi.advanceTimersByTime(2000)
      await click('.clock .digits')
      expect(time()).toBe('01:59')
      await click('.clock footer button:last-child')
      expect(time()).toBe('02:00')
      await click('.clock .primary')
      await key('p')
      vi.advanceTimersByTime(109900)
      await nextTick()
      expect(time()).toBe('00:11')
      expect(warning()).toBe(false)
      vi.advanceTimersByTime(100)
      await nextTick()
      expect(time()).toBe('00:10')
      expect(warning()).toBe(true)
      await click('.clock .primary')
      vi.advanceTimersByTime(12000)
      expect(time()).toBe('00:10')
      expect(warning()).toBe(true)
      await click('.clock .primary')
      vi.advanceTimersByTime(10000)
      await nextTick()
      expect(time()).toBe('00:00')
      expect(warning()).toBe(true)
      expect(host.querySelector('.clock [role=status]')?.textContent).toBe('时间到')
      vi.advanceTimersByTime(10000)
      await nextTick()
      expect(change).toHaveBeenCalledTimes(1)
      expect(change).toHaveBeenLastCalledWith(9)
      await click('.clock footer button:last-child')
      expect(warning()).toBe(false)
      await click('.screen')
      expect(change).toHaveBeenLastCalledWith(10)
    } finally { vi.useRealTimers() }
  })

  it('arms sound on a user action, rings only on expiry and cancels on reset or slide exit', async()=>{
    vi.useFakeTimers()
    const start=vi.fn(), stop=vi.fn()
    const close=vi.fn(async()=>{}), resume=vi.fn(async()=>{})
    const gain={setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()}
    const voices:{onended?:()=>void}[]=[]
    vi.stubGlobal('AudioContext',class {
      currentTime=0
      state='suspended'
      resume=resume
      close=close
      createOscillator(){
        const tone={frequency:{value:0},connect:vi.fn(),start,stop,onended:undefined}
        voices.push(tone)
        return tone
      }
      createGain(){return {gain,connect:vi.fn()}}
    })
    try {
      const brief=compile(':::countdown {seconds: 2}\n:::\n---\n# 结束',library)
      const {click,key,change}=await show(1,false,brief)
      expect(resume).not.toHaveBeenCalled()
      await click('.clock .primary')
      expect(resume).toHaveBeenCalledOnce()
      vi.advanceTimersByTime(1000)
      await click('.clock .primary')
      vi.advanceTimersByTime(3000)
      expect(close).toHaveBeenCalledOnce()
      expect(start).not.toHaveBeenCalled()
      await click('.clock .primary')
      vi.advanceTimersByTime(1000)
      await nextTick()
      expect(start).toHaveBeenCalledTimes(2)
      expect(stop).toHaveBeenCalledTimes(2)
      expect(gain.linearRampToValueAtTime).toHaveBeenCalledTimes(8)
      vi.advanceTimersByTime(5000)
      expect(start).toHaveBeenCalledTimes(2)
      expect(change).toHaveBeenCalledTimes(1)
      await click('.clock .primary')
      expect(close).toHaveBeenCalledTimes(2)
      voices[0].onended?.()
      expect(close).toHaveBeenCalledTimes(2)
      await click('.clock footer button:last-child')
      expect(close).toHaveBeenCalledTimes(3)
      await click('.clock .primary')
      await key('PageDown')
      expect(close).toHaveBeenCalledTimes(4)
      vi.advanceTimersByTime(5000)
      expect(start).toHaveBeenCalledTimes(2)
      expect(change).toHaveBeenLastCalledWith(1)
    } finally { vi.unstubAllGlobals(); vi.useRealTimers() }
  })

  it('keeps the slide still when audio is blocked and another timer is still running', async()=>{
    vi.useFakeTimers()
    const close = vi.fn(async()=>{})
    vi.stubGlobal('AudioContext', class {
      state = 'suspended'
      async resume() { throw new Error('Audio disabled') }
      close = close
    })
    try {
      const pair = compile(':::countdown {seconds: 1}\n:::\n\n:::countdown {seconds: 6}\n:::\n---\n# 结束',library)
      const {host,key,change} = await show(1,false,pair)
      const buttons = host.querySelectorAll<HTMLButtonElement>('.clock .primary')
      expect(buttons).toHaveLength(2)
      for (const button of buttons) button.click()
      await nextTick()
      expect(close).toHaveBeenCalledTimes(2)
      vi.advanceTimersByTime(1000)
      await nextTick()
      expect(host.querySelectorAll('.clock .finished')).toHaveLength(1)
      await key('p')
      vi.advanceTimersByTime(8000)
      await nextTick()
      expect(host.querySelectorAll('.clock .finished')).toHaveLength(2)
      expect(change).toHaveBeenCalledTimes(1)
      await key('p')
      vi.advanceTimersByTime(3100)
      await nextTick()
      expect(change).toHaveBeenLastCalledWith(1)
    } finally { vi.unstubAllGlobals(); vi.useRealTimers() }
  })

  it('previews and downloads edited phrases as text, then restores both defaults',async()=>{
    const save = vi.spyOn(downloads,'downloadBlob').mockImplementation(()=>{})
    const {host,click,change} = await show(10)
    const [first,second] = host.querySelectorAll<HTMLInputElement>('.phrases input')
    const edit = async (input:HTMLInputElement, value:string) => {
      input.focus()
      input.value = value
      input.dispatchEvent(new Event('input',{bubbles:true}))
      await nextTick()
      expect(host.querySelector('.example h2')?.textContent).toBe(value)
    }
    await edit(first,'Hello <A> & B')
    await edit(second,'早上好 "世界" </script>')
    await click('.example button')
    expect(host.querySelector('.example h2')?.textContent).toBe(first.value)
    await click('.browser footer button:last-child')
    const [name,file] = save.mock.calls[0]
    expect(name).toBe('index.html')
    const reader = new FileReader()
    const data = await new Promise<string>((resolve,reject)=>{
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsText(file)
    })
    const html = new DOMParser().parseFromString(data,'text/html')
    expect(html.querySelector('#title')?.textContent).toBe(first.value)
    expect(html.scripts).toHaveLength(1)
    expect(html.scripts[0].textContent).toContain(JSON.stringify(second.value).replaceAll('<','\\u003c'))
    await click('.phrases button')
    expect([first.value,second.value]).toEqual(['Good morning!','早上好！'])
    expect(host.querySelector('.example h2')?.textContent).toBe(first.value)
    expect(change).toHaveBeenLastCalledWith(9)
  })
})

describe('presentation controls',()=>{
  it('collects only the media used when replacing bundled photos with local files',()=>{
    const illustrated = lesson.replaceAll(/image: (lake|summit|ridge)/g,'image: ./assets/$1.webp')
    expect(planExport(illustrated,document)).toEqual({
      pages:12,paths:['lake.webp','summit.webp','ridge.webp'],
    })
    expect(deck.pages.map(p=>p.cues)).toEqual([0,2,0,1,1,2,0,2,1,0,0,0])
    const names = new Set<string>()
    for(const p of deck.pages) walkNodes(p.nodes,n=>names.add(n.name))
    expect(names.size).toBe(14)
  })

  it('can export every component example and layout without fetching remote assets',()=>{
    for(const mode of ['catalog','layouts'] as const) {
      const plan = planExport(tourSource(mode),document)
      expect(plan.paths).toEqual([])
      expect(plan.pages).toBe(mode==='catalog'?100:30)
    }
  })

  it('uses a clean stage, agenda jumps and home buttons with no escape into editing',async()=>{
    const product = compile(lesson.replaceAll('variant: cinema','variant: product'),library)
    const {host,change,click,key,close} = await show(1,false,product)
    expect(host.querySelector('.studio, .exit-player, [aria-label="退出放映"]')).toBeNull()
    expect(host.querySelector('.presenter')?.classList.contains('awake')).toBe(false)
    expect(host.querySelector('h2')?.textContent).toBe('双语欢迎页')
    await click('.byline button')
    expect(change).toHaveBeenLastCalledWith(1)
    await key('PageDown')
    await click('.agenda nav button:nth-of-type(2)')
    expect(change).toHaveBeenLastCalledWith(5)
    await key('Escape')
    expect(close).not.toHaveBeenCalled()
    await click('.md-return')
    expect(change).toHaveBeenLastCalledWith(2)
    await key('End')
    expect(host.querySelector('h2')?.textContent).toContain('你好，世界！')
    await click('.byline button')
    expect(change).toHaveBeenLastCalledWith(2)
  })

  it('advances tab panels with the remote or a direct selection',async()=>{
    const {host, key, click, change} = await show(6)
    const current = () => host.querySelector('[role=tab][aria-selected=true]')?.textContent
    expect(current()).toContain('写标题')
    await key('ArrowRight')
    expect(current()).toContain('放按钮')
    await click('[role=tab]:last-child')
    expect(current()).toContain('交换文字')
    await key('ArrowLeft')
    expect(current()).toContain('放按钮')
    await click('.screen')
    expect(current()).toContain('交换文字')
    await key('ArrowRight')
    expect(change).toHaveBeenLastCalledWith(6)
  })

  it('lets students answer, retry and operate the webpage without advancing the slide',async()=>{
    // An independent preview must not follow the code's step controls.
    const independent = compile(lesson.replaceAll(', sync: swap',''),library)
    const {host, key, click, change} = await show(7,false,independent)
    await click('.answers button:first-child')
    expect(host.querySelector('.quiz [role=status]')?.textContent).toContain('再想一想')
    await click('.answers button:nth-child(2)')
    expect(host.querySelector('.quiz [role=status]')?.textContent).toContain('回答正确')
    await key('k')
    await key('t')
    expect(host.querySelector('.md-stage')?.getAttribute('data-theme')).toBe('island-dark')
    expect(host.querySelector('.quiz [role=status]')?.textContent).toContain('回答正确')
    expect(change).toHaveBeenCalledTimes(1)
    await key('ArrowRight')
    const label = ()=>host.querySelector('.example h2')?.textContent
    expect(label()).toBe('Hello World')
    await click('.example button')
    expect(label()).toBe('你好，世界！')
    await key('ArrowRight')
    expect(label()).toBe('你好，世界！')
    await click('.example button')
    expect(label()).toBe('Hello World')
    expect(change).toHaveBeenLastCalledWith(7)
    expect(host.querySelector('.source-line.focus')?.textContent).toContain('button.onclick')
  })

  it('keeps presenter navigation, references and final checklist working throughout the course',async()=>{
    const {host, key, change, click, close} = await show(1,true)
    for (let i=0;i<deck.pages.length;i++) {
      expect(change).toHaveBeenLastCalledWith(i)
      expect(host.querySelectorAll('article.md-stage')).toHaveLength(1)
      expect(host.querySelector('article .md-fallback')).toBeNull()
      for (const a of host.querySelectorAll('article a')) {
        expect(a.getAttribute('href')).toMatch(/^https:\/\//)
        expect(a.getAttribute('rel')).toContain('noopener')
      }
      if (i === 8) {
        await key('ArrowRight')
        expect(host.querySelector('.files button[aria-pressed=true]')?.textContent).toContain('JavaScript')
      }
      if (i === 10) {
        await click('.todo input')
        expect(host.querySelector('output')?.textContent).toContain('1 / 5')
      }
      await key('PageDown')
    }
    await key('Escape')
    expect(close).toHaveBeenCalledWith(deck.pages.length-1)
  })
})
