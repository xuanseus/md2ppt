import { createApp, h, nextTick, ref, withDirectives } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import { usePlayer } from '../src/player/usePlayer'
import { library } from '../src/blocks/catalog'
import { compile } from '../src/engine/compile'
import { vFit } from '../src/stage/fit'

const cleanups: (()=>void)[] = []
afterEach(()=>{
  for(const cleanup of cleanups.splice(0)) cleanup()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
function mount() {
  const source = ref(library.get('steps')!.example+'\n---\n# 结束')
  let player!: ReturnType<typeof usePlayer>
  const close=vi.fn(), showOverview=vi.fn(), wake=vi.fn()
  const app = createApp({
    setup() {
      player=usePlayer(0, {deck:()=>compile(source.value,library), page:vi.fn(), close,
        showOverview, nextKit:vi.fn(), nextTheme:vi.fn(), wake})
      return ()=>h('main',{ onWheel:player.wheel,onClick:player.clickSlide },[
        h('button','answer'), h('input'), h('dialog', [h('div','overview')]),
      ])
    },
  })
  const root = document.createElement('div')
  document.body.append(root)
  app.mount(root)
  cleanups.push(()=>app.unmount())
  const surface = root.querySelector('main')!
  const wheel=(dy:number,extra:WheelEventInit={},el:Element=surface)=>{
    const e=new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:dy,...extra})
    el.dispatchEvent(e)
    return e.defaultPrevented
  }
  const key=(k:string,el:Element=document.body)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))
  return {surface, source, player, wheel, key, close, showOverview, wake}
}

it('treats a wheel gesture as one click and consumes its inertial tail without scrolling',()=>{
  vi.useFakeTimers()
  const {surface,player,wheel}=mount()
  surface.click()
  expect(player.position.value).toEqual({page:0,cue:1})
  expect(wheel(100)).toBe(true)
  for(const dy of [110,78,41,16,5]) { vi.advanceTimersByTime(35); wheel(dy) }
  expect(player.position.value).toEqual({page:0,cue:2})
  wheel(-90)
  expect(player.position.value.cue).toBe(1)
  wheel(3,{deltaMode:1})
  vi.advanceTimersByTime(250)
  wheel(120)
  expect(player.position.value).toEqual({page:0,cue:3})
  vi.advanceTimersByTime(250)
  wheel(120)
  expect(player.position.value).toEqual({page:1,cue:0})
  wheel(-110)
  expect(player.position.value).toEqual({page:0,cue:3})
})

it('keeps interactive controls, dialogs, horizontal motion and browser zoom independent',()=>{
  const {surface,player,close,wheel,key}=mount()
  surface.querySelector('button')!.click()
  const input=surface.querySelector('input')!
  input.click()
  key(' ',input)
  key('ArrowLeft',input)
  expect(wheel(400,{ctrlKey:true})).toBe(false)
  expect(wheel(200,{},surface.querySelector('dialog')!)).toBe(false)
  expect(wheel(60,{deltaX:90})).toBe(true)
  expect(player.position.value).toEqual({page:0,cue:0})
  key('Escape',input)
  expect(close).toHaveBeenCalledOnce()
})

it('does not advance when a component replaces its clicked icon before the event bubbles',()=>{
  const {surface,player}=mount()
  const button=surface.querySelector('button')!
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
  button.replaceChildren(icon)
  button.addEventListener('click',()=>button.replaceChildren('暂停'))
  icon.dispatchEvent(new MouseEvent('click',{bubbles:true,composed:true}))
  expect(icon.isConnected).toBe(false)
  expect(player.position.value).toEqual({page:0,cue:0})
  surface.click()
  expect(player.position.value.cue).toBe(1)
})

it('reveals the Dock on a bottom tap without also advancing on the synthetic click',()=>{
  vi.useFakeTimers()
  const {surface,player,wake}=mount()
  function tap(y:number,target:Element=surface) {
    const point = {clientX:125,clientY:y}
    player.touchStart({target,touches:[point]} as unknown as TouchEvent)
    player.touchEnd({target,changedTouches:[point]} as unknown as TouchEvent)
    target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  }
  tap(window.innerHeight-9,surface.querySelector('button')!)
  expect(wake).not.toHaveBeenCalled()
  tap(window.innerHeight-9)
  expect(wake).toHaveBeenCalledOnce()
  expect(player.position.value.cue).toBe(0)
  vi.advanceTimersByTime(460)
  tap(window.innerHeight/2)
  expect(wake).toHaveBeenCalledOnce()
  expect(player.position.value.cue).toBe(1)
})

it('caps the largest zoom to the available horizontal or vertical space after fitting',()=>{
  let resize!: () => void
  vi.stubGlobal('ResizeObserver',class {
    constructor(callback:()=>void){ resize=callback }
    observe() {}
    disconnect() {}
  })
  const host=document.createElement('div')
  document.body.append(host)
  const app=createApp({render:()=>withDirectives(
    h('section',{style:{padding:'36px 64px'}},[h('div')]),[[vFit]],
  )})
  app.mount(host)
  cleanups.push(()=>app.unmount())
  const sheet=host.querySelector('section')!
  const content=sheet.querySelector('div')!
  let height=500
  Object.defineProperties(sheet,{clientWidth:{value:1280},clientHeight:{value:720}})
  Object.defineProperties(content,{offsetWidth:{value:1152},offsetHeight:{get:()=>height}})
  const read=(name:string)=>Number(content.style.getPropertyValue('--'+name))
  for(height of [500,648,850,1260]){
    resize()
    const fit=read('fit')
    const large=fit*Math.min(1.5/1.25,read('zoom-width'),read('zoom-height'))
    expect(large).toBeGreaterThan(fit)
    expect(1152*large).toBeLessThanOrEqual(1280*.966+.001)
    expect(height*large).toBeLessThanOrEqual(720*.966+.001)
  }
})

it.each(['button','footer'])('reserves space for a low %s even while the dock is hidden', tag => {
  let resize!: () => void
  vi.stubGlobal('ResizeObserver',class {
    constructor(callback:()=>void){ resize=callback }
    observe() {}
    disconnect() {}
  })
  const host = document.body.appendChild(document.createElement('main'))
  host.className = 'presenter'
  const app = createApp({ render: () => h('div',{class:'present-page'},[
    withDirectives(h('section',{style:{padding:'20px 30px'}},[h('div',[
      tag === 'button' ? h('button') : h('footer', {'data-dock-clearance':''}, '模拟输出'),
    ])]),[[vFit]]),
  ]) })
  const dock = document.createElement('nav')
  dock.className = 'dock-hit'
  const mountPoint = host.appendChild(document.createElement('div'))
  host.appendChild(dock)
  app.mount(mountPoint)
  cleanups.push(() => { app.unmount(); host.remove() })
  const sheet = host.querySelector('section')!
  const content = sheet.querySelector('div')!
  const control = sheet.querySelector(tag)!
  Object.defineProperties(sheet,{clientWidth:{value:844},clientHeight:{value:390}})
  Object.defineProperties(content,{offsetWidth:{value:784},offsetHeight:{value:350}})
  let y = 300
  Object.defineProperties(control,{offsetHeight:{value:40},offsetTop:{get:()=>y},offsetParent:{value:content}})
  Object.defineProperty(dock,'offsetHeight',{value:64})
  const read = (name:string) => parseFloat(content.style.getPropertyValue('--'+name))
  resize()
  const base = read('fit')
  const zoom = Math.min(1.2,read('zoom-height'),read('zoom-width'))
  const translation = Math.min(0,read('dock-limit')-read('action-offset')*zoom)
  expect(195 + translation - 175 * base * zoom).toBeGreaterThanOrEqual(0)
  expect(195 + translation + 165 * base * zoom).toBeLessThanOrEqual(326.01)
  dock.style.opacity = '0'
  resize()
  expect(read('fit')).toBe(base)
  y = 100
  resize()
  expect(read('fit')).toBe(1)
  expect(read('dock-limit') - read('action-offset')).toBeGreaterThan(0)

  // A workshop can end with text or a diagram below its final control.
  sheet.classList.add('md-stage')
  sheet.dataset.design = 'workshop'
  content.append('请在离开本页前下载练习文件。')
  resize()
  const lessonFit = read('fit')
  const lessonZoom = Math.min(1.2,read('zoom-height'),read('zoom-width'))
  const shift = Math.min(0,read('dock-limit')-read('action-offset')*lessonZoom)
  expect(195 + shift - 175 * lessonFit * lessonZoom).toBeGreaterThanOrEqual(0)
  expect(195 + shift + 175 * lessonFit * lessonZoom).toBeLessThanOrEqual(326.01)
})

it('stops autoplay on manual interaction and clamps to the updated document',async()=>{
  vi.useFakeTimers()
  const {source,player,key,showOverview}=mount()
  key('p')
  await nextTick()
  vi.advanceTimersByTime(3000)
  expect(player.position.value.cue).toBe(1)
  key('ArrowRight')
  await nextTick()
  vi.advanceTimersByTime(8000)
  expect(player.position.value.cue).toBe(2)
  key('o')
  expect(showOverview).toHaveBeenCalledOnce()
  key('2')
  key('Enter')
  expect(player.position.value).toEqual({page:1,cue:0})
  source.value='# Single'
  await nextTick()
  expect(player.position.value).toEqual({page:0,cue:0})
  expect(player.last.value).toBe(true)
})
