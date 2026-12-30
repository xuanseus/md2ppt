import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import { usePalette } from '../src/engine/theme'
import Library from '../src/library/Library.vue'
import { changeShelf, type Shelf } from '../src/library/model'

const project='测试'
const source='# 标题\n观点'
const file=project+'.md'
let unmount:(()=>void)|undefined
afterEach(()=>{
  unmount?.()
  document.body.replaceChildren()
  localStorage.clear()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

async function mountLibrary() {
  vi.stubGlobal('innerWidth',1280)
  let shelf:Shelf={project:file,folders:[],notes:[
    {path:file,text:source,updated:1},
    {path:'其他.md',text:'# 笔记\n[[测试]]',updated:2},
    {path:'测试-ppt.md',text:'# 开头\n\n---\n\n## 下页\n内容',updated:3},
  ]}
  const fetch=vi.fn(async(_url:string,options:RequestInit)=>{
    if(options.body) {
      try{shelf=changeShelf(shelf,JSON.parse(String(options.body)))}
      catch{return Response.json({error:'保存冲突'},{status:409})}
    }
    return Response.json(shelf)
  })
  vi.stubGlobal('fetch',fetch)
  const visible=ref(true),path=ref(file)
  const play=vi.fn()
  const app=createApp({setup(){
    const palette=usePalette()
    return ()=>h(Library,{project,source,path:path.value,visible:visible.value,reduced:true,palette,
      onSelect:p=>path.value=p,onPlay:play})
  }})
  const root=document.createElement('div')
  document.body.append(root)
  app.mount(root)
  unmount=()=>app.unmount()
  const tick=async()=>{await nextTick();await new Promise(r=>setTimeout(r,0));await nextTick()}
  const button=async(name:string)=>{
    const el=[...root.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===name||b.textContent?.trim()===name)
    expect(el,name).toBeDefined()
    el!.click()
    await tick()
  }
  const input=()=>root.querySelector('textarea')!
  const key=async(value:string,other:KeyboardEventInit={})=>{
    const event=new KeyboardEvent('keydown',{key:value,ctrlKey:true,cancelable:true,bubbles:true,...other})
    input().dispatchEvent(event)
    await tick()
    return event.defaultPrevented
  }
  await tick()
  return {root,path,button,input,visible,fetch,play,key,tick,disk:()=>shelf.notes.find(n=>n.path===file)!}
}

it('separates drafts, switches tabs and saves only on a deliberate request',async()=>{
  const {path,button,input,visible,key,tick,disk}=await mountLibrary()
  await button('源码')
  input().setSelectionRange(5,7)
  expect(await key('b')).toBe(true)
  expect(input().value).toBe('# 标题\n**观点**')
  expect(disk().text).toBe(source)
  await button('其他.md')
  expect(path.value).toBe('其他.md')
  await button(file)
  expect(input().value).toBe('# 标题\n**观点**')
  await key('z')
  expect(input().value).toBe(source)
  await key('z',{shiftKey:true})
  expect(input().value).toBe('# 标题\n**观点**')
  visible.value=false
  await tick()
  expect(await key('s')).toBe(false)
  expect(disk().text).toBe(source)
  visible.value=true
  await tick()
  await key('s')
  expect(disk().text).toBe('# 标题\n**观点**')
})
it('keeps a stale draft visible, and can play the paired deck at the selected page',async()=>{
  const {root,button,input,key,play,disk}=await mountLibrary()
  await button('源码')
  input().setSelectionRange(5,7)
  await key('i')
  disk().text='# 更新'
  await key('s')
  expect(root.querySelector('[role=alert]')?.textContent).toContain('保留你的草稿')
  expect(input().value).toContain('*观点*')
  expect(disk().text).toBe('# 更新')
  await button('查看课件')
  await button('下一页')
  await button('从当前页放映')
  expect(play).toHaveBeenCalledWith(expect.objectContaining({pages:expect.any(Array)}),1)
})
