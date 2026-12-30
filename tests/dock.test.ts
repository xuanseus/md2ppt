import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, shallowRef } from 'vue'
import { useThemeReveal } from '../src/player/useThemeReveal'
import { library } from '../src/blocks/catalog'
import { compile } from '../src/engine/compile'
import { usePalette } from '../src/engine/theme'
import { fillGlassMap } from '../src/ui/glass'
import Presenter from '../src/player/Presenter.vue'

const cleanup: Array<() => void> = []
afterEach(() => {
  for (const dispose of cleanup.splice(0)) dispose()
  document.body.replaceChildren()
  localStorage.removeItem('content-scale')
  vi.restoreAllMocks()
  vi.useRealTimers()
})

async function settle() { await nextTick(); await nextTick() }
async function mount() {
  vi.useFakeTimers()
  const host = document.createElement('div')
  document.body.append(host)
  const palette = usePalette({ theme:'sunset-dark', scene:'auto' })
  const deck = compile(library.get('steps')!.example+'\n---\n# 下一页',library)
  const close = vi.fn()
  const app = createApp({render: () => h(Presenter, {
    deck, start:0, palette, reduced:true, canClose:true, title:'Dock', onClose:close,
  })})
  app.mount(host)
  cleanup.push(() => app.unmount())
  await settle()
  const button = (name:string) => host.querySelector<HTMLButtonElement>('.switch-'+name)!
  const options = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]'))
  const scale = () => button('scale').textContent
  const key = async (key:string, el:EventTarget = window) => {
    el.dispatchEvent(new KeyboardEvent('keydown',{ key, bubbles:true, cancelable:true }))
    await settle()
  }
  function pointer(type:string, x=110,y=520, el:EventTarget=window, id=12) {
    el.dispatchEvent(new PointerEvent(type,{
      clientX:x,clientY:y,button:0,bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:true,
    }))
  }
  const down = (name:string) => {
    const el = button(name)
    vi.spyOn(el,'getBoundingClientRect').mockReturnValue(new DOMRect(60,500,120,40))
    pointer('pointerdown',110,520,el)
  }
  const hold = async (name:string) => {
    down(name)
    vi.advanceTimersByTime(499)
    await settle()
    expect(options()).toHaveLength(0)
    vi.advanceTimersByTime(1)
    await settle()
    options().forEach((el,i) => vi.spyOn(el,'getBoundingClientRect').mockReturnValue(new DOMRect(55,100+i*42,180,40)))
    return options()
  }
  return { host, palette, close, button, options, scale, key, pointer, down, hold }
}

function motionFixture() {
  const screen = shallowRef(document.createElement('div'))
  let reduced = false
  let reveal!: ReturnType<typeof useThemeReveal>
  const app = createApp({ setup() {
    reveal = useThemeReveal(screen, () => reduced)
    return () => null
  } })
  app.mount(document.createElement('div'))
  cleanup.push(() => app.unmount())
  return { screen: screen.value, reveal, reduce() { reduced = true } }
}

it('scopes the reveal to the stage and keeps the latest selection when snapshots overlap',async()=>{
  const { screen, reveal } = motionFixture()
  vi.spyOn(screen, 'getBoundingClientRect').mockReturnValue(new DOMRect(20,10,800,600))
  const skip = vi.fn()
  const completed: (() => void)[] = []
  const start = vi.fn((update: () => Promise<void>) => ({
    ready: update(),
    finished: new Promise<void>(resolve => { completed.push(resolve) }),
    skipTransition: skip,
  }))
  Object.defineProperty(screen,'startViewTransition',{ value: start })
  const apply = vi.fn()
  reveal(apply, {x: 55,y: 80})
  expect(screen.style.getPropertyValue('--reveal-x')).toBe('35px')
  expect(screen.style.getPropertyValue('--reveal-y')).toBe('70px')
  expect(document.documentElement.classList.contains('player-reveal')).toBe(false)
  reveal(apply)
  expect(skip).toHaveBeenCalledTimes(1)
  expect(apply).toHaveBeenCalledTimes(2)
  completed[0]()
  await settle()
  expect(screen.style.getPropertyValue('--reveal-radius')).toBe('500px')
  completed[1]()
  await settle()
  expect(screen.style.getPropertyValue('--reveal-radius')).toBe('')
  expect(screen.classList.contains('player-reveal')).toBe(false)
})

it('uses a local fade when scoped transitions are unavailable and respects reduced motion',()=>{
  const { screen, reveal, reduce } = motionFixture()
  const cancel = vi.fn()
  const animate = vi.fn(() => ({ cancel }))
  Object.defineProperties(screen, { startViewTransition: { value: undefined }, animate: { value: animate } })
  const apply = vi.fn()
  reveal(apply)
  reduce()
  reveal(apply)
  expect(apply).toHaveBeenCalledTimes(2)
  expect(animate).toHaveBeenCalledOnce()
  expect(cancel).toHaveBeenCalledOnce()
})

it('cycles once per tap or keyboard shortcut and keeps the current teaching step', async () => {
  const {host,palette,button,scale,key,pointer,down} = await mount()
  await key('ArrowRight')
  expect(scale()).toBe('1.25×')
  down('kit')
  vi.advanceTimersByTime(210)
  pointer('pointerup')
  button('kit').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))
  await settle()
  expect(palette.currentKit.value.id).toBe('animal-island')
  expect(palette.theme.value.name).toBe('island-light')
  await key('T')
  expect(palette.theme.value.name).toBe('island-dark')
  await key('k')
  expect(palette.currentKit.value.id).toBe('holo')
  button('scale').click()
  await settle()
  expect(scale()).toBe('1.5×')
  expect(localStorage.getItem('content-scale')).toBe('2')
  await key('s')
  expect(scale()).toBe('1×')
  await key('S')
  expect(scale()).toBe('1.25×')
  expect(localStorage.getItem('content-scale')).toBe('1')
  expect(host.querySelector('.page-info small')?.textContent).toContain('1/3')
  expect(host.querySelector('[data-theme]')?.getAttribute('data-theme')).toBe('neon-dark')
})

it('slides over the live menu and selects the release target without an extra click', async () => {
  const {host,palette,button,options,scale,key,pointer,hold} = await mount()
  await key('p')
  const kits = await hold('kit')
  expect(host.querySelector('[aria-label=自动播放]')?.getAttribute('aria-pressed')).toBe('false')
  expect(kits).toHaveLength(7)
  expect(kits[0].getAttribute('aria-checked')).toBe('true')
  pointer('pointermove',112,198)
  await settle()
  expect(kits[2].hasAttribute('data-highlighted')).toBe(true)
  expect(palette.currentKit.value.id).toBe('beats')
  pointer('pointerup',112,160,window,88)
  expect(options()).toHaveLength(7)
  pointer('pointerup',112,280)
  button('kit').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))
  await settle()
  expect(options()).toHaveLength(0)
  expect(palette.currentKit.value.id).toBe('shuimo')
  expect((await hold('theme'))).toHaveLength(6)
  pointer('pointerup',112,157)
  await settle()
  expect(palette.theme.value.name).toBe('rice-paper')
  expect((await hold('scale')).map(o=>o.textContent)).toEqual(['1×','1.25×','1.5×'])
  pointer('pointerup',112,113)
  await settle()
  expect(scale()).toBe('1×')
  expect(host.querySelector('.page-info small')?.textContent).toContain('0/3')
})

it('cancels on release outside, early drag, focus loss, resize and interrupted touches', async () => {
  const {button,options,scale,pointer,down,hold} = await mount()
  down('scale')
  pointer('pointermove',50,150)
  vi.advanceTimersByTime(750)
  await settle()
  expect(options()).toHaveLength(0)
  for (const event of ['pointerup','pointercancel','lostpointercapture','blur','resize','visibilitychange']) {
    expect(await hold('scale')).toHaveLength(3)
    if (event==='visibilitychange') document.dispatchEvent(new Event(event))
    else if (event==='blur' || event==='resize') window.dispatchEvent(new Event(event))
    else pointer(event,110,520,button('scale'))
    pointer('pointerup',112,115)
    await settle()
    expect(options()).toHaveLength(0)
    expect(scale()).toBe('1.25×')
  }
})

it('supports keyboard and context menus without advancing the slide or closing the player',async()=>{
  localStorage.setItem('content-scale','0')
  const {host,button,options,scale,key,close} = await mount()
  expect(scale()).toBe('1×')
  await key('ArrowDown',button('scale'))
  expect(document.activeElement).toBe(options()[0])
  await key('ArrowUp')
  expect(document.activeElement).toBe(options()[2])
  await key('Enter')
  expect(scale()).toBe('1.5×')
  expect(document.activeElement).toBe(button('scale'))
  button('theme').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))
  await settle()
  expect(options()).toHaveLength(6)
  await key('Home')
  await key('Escape')
  expect(close).not.toHaveBeenCalled()
  expect(button('theme').getAttribute('aria-expanded')).toBe('false')
  expect(host.querySelector('[data-theme]')?.getAttribute('data-theme')).toBe('sunset-dark')
  button('kit').dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}))
  expect(host.querySelector('.page-info small')?.textContent).toContain('0/3')
})

it('refracts the rounded rim symmetrically while keeping the middle of the glass flat',()=>{
  const w=110, h=40
  const map=new Uint8ClampedArray(w*h*4)
  fillGlassMap(map,w,h,999)
  const pixel=(x:number,y:number)=>Array.from(map.slice((y*w+x)*4,(y*w+x+1)*4))
  expect(pixel(55,20)).toEqual([128,128,128,255])
  expect(pixel(0,0)).toEqual([128,128,128,255])
  expect(pixel(0,20)[0]).toBeGreaterThan(200)
  expect(pixel(0,20)[0]+pixel(109,20)[0]).toBe(256)
  expect(pixel(55,0)[1]).toBeGreaterThan(200)
  expect(pixel(55,0)[1]+pixel(55,39)[1]).toBe(256)
})

it('keeps original slide numbers when searching the overview and uses the slide palette in dialogs',async()=>{
  const {host,key}=await mount()
  const overview=host.querySelector<HTMLDialogElement>('.overview')!
  overview.showModal=()=>overview.setAttribute('open','')
  overview.close=()=>{ overview.removeAttribute('open');overview.dispatchEvent(new Event('close')) }
  expect(host.querySelector('.presenter')?.getAttribute('data-skin')).toBe('dark')
  await key('k')
  expect(host.querySelector('.presenter')?.getAttribute('data-skin')).toBe('light')
  await key('o')
  const input=overview.querySelector<HTMLInputElement>('input[type=search]')!
  expect(input).toBeTruthy()
  for (const term of ['第几页','2','下一页']) {
    input.value=term
    input.dispatchEvent(new Event('input',{bubbles:true}))
    await settle()
    expect(overview.querySelectorAll('.page-tile')).toHaveLength(term==='第几页'?0:1)
  }
  input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,isComposing:true}))
  await settle()
  expect(overview.open).toBe(true)
  const enter = new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})
  input.dispatchEvent(enter)
  await settle()
  // Native focus restoration must not let Enter click the Dock button again.
  expect(enter.defaultPrevented).toBe(true)
  expect(host.querySelector('.page-info b')?.textContent).toBe('2')
  expect(overview.open).toBe(false)
  await key('o')
  overview.dispatchEvent(new Event('close'))
  await settle()
  expect(overview.querySelectorAll('.page-tile')).toHaveLength(2)
})
