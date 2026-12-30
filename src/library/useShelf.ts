import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { clean, formatForDisk, paired, stem, vacant, asMarkdown, type Change, type Note, type Shelf } from './model'
import { readCache, repository, writeCache } from './storage'

interface Draft { base:string; value:string }
export type View='read'|'source'|'split'
export function useShelf(props:{project:string;source:string;visible:boolean;path:string},selected:(path:string)=>void) {
  const {prefix,access}=repository(props.project,props.source)
  const shelf=shallowRef<Shelf>({folders:[],notes:[],project:''})
  const ready=ref(false),working=ref(false),error=ref(''),notice=ref('')
  const active=ref(''), tabs=ref(readCache<string[]>(prefix+'tabs',[],true))
  const favorites=ref(readCache<string[]>(prefix+'stars',[]))
  const closed:string[]=[]
  const views=reactive(readCache<Record<string,View>>(prefix+'views',{},true))
  const drafts=reactive(new Map(readCache<[string,Draft][]>(prefix+'drafts',[],true)))
  const cached=ref(true)
  const trash=computed(()=>shelf.value.notes.filter(n=>n.trashed))
  const notes=computed(()=>{
    const entries=shelf.value.notes.filter(n=>!n.trashed)
    for(const [path,draft] of drafts)
      if(!entries.some(n=>n.path===path)) entries.push({path,text:draft.base,updated:-1})
    return entries
  })
  const byPath=computed(()=>new Map(notes.value.map(n=>[n.path,n])))
  const note=computed(()=>byPath.value.get(active.value))
  const textOf=(n:Note)=>drafts.get(n.path)?.value??clean(n.text)
  const source=computed(()=>note.value?textOf(note.value):'')
  const edited=computed(()=>drafts.has(active.value))
  const diverged=computed(()=>edited.value && (note.value?.updated===-1 || drafts.get(active.value)?.base!==note.value?.text))
  const partner=computed(()=>byPath.value.get(paired(active.value)))
  const view=computed<View>({
    get:()=>views[active.value]||'read',
    set:value=>{views[active.value]=value;writeCache(prefix+'views',views,true)},
  })
  function remember() {
    cached.value=writeCache(prefix+'drafts',Array.from(drafts),true)
  }
  function edit(value:string) {
    const item=note.value
    if (!item) return
    const path=item.path
    if (value===clean(item.text) && item.updated!==-1) drafts.delete(path)
    else drafts.set(path,{base:drafts.get(path)?.base??item.text,value})
    remember()
  }
  function discard() {
    drafts.delete(active.value)
    remember()
    if (!note.value) close(active.value)
  }
  let toastTimer:number|undefined
  function toast(message:string) {
    notice.value=message
    clearTimeout(toastTimer)
    toastTimer=window.setTimeout(()=>notice.value='',2800)
  }
  function open(path:string,mode?:View) {
    if (!byPath.value.has(path)) return
    if (!tabs.value.includes(path)) tabs.value.push(path)
    active.value=path
    if (mode) view.value=mode
  }
  function close(path:string) {
    const idx=tabs.value.indexOf(path)
    if (idx===-1) return
    closed.push(path)
    tabs.value.splice(idx,1)
    if(active.value===path) active.value=tabs.value[idx]??tabs.value.at(-1)??''
    if(drafts.has(path)) toast('草稿已暂存在当前浏览器标签页')
  }
  function reopen() {
    let path=closed.pop()
    while (path && !byPath.value.has(path)) path=closed.pop()
    if (path) open(path)
    else toast('没有最近关闭的文稿')
  }
  function star(path:string) {
    favorites.value=favorites.value.includes(path)?favorites.value.filter(t=>t!==path):[...favorites.value,path]
    writeCache(prefix+'stars',favorites.value)
  }
  function reconcile(initial=false) {
    tabs.value=tabs.value.filter(p=>byPath.value.has(p))
    for (const [path,draft] of drafts) {
      const disk=byPath.value.get(path)
      if(disk && disk.updated!==-1 && clean(disk.text)===draft.value) drafts.delete(path)
    }
    if (initial) {
      const last=readCache<string>(prefix+'last','',true)
      const target=[props.path,last,shelf.value.project,tabs.value[0],notes.value[0]?.path].find(p=>p&&byPath.value.has(p))
      if (target) open(target)
    } else if (active.value && !note.value) active.value=tabs.value.at(-1)??''
  }
  let request=0
  async function refresh() {
    if (working.value || !props.visible) return
    const token=++request
    try {
      const data=await access()
      if (token!==request) return
      shelf.value=data
      reconcile(!ready.value)
      ready.value=true
      if (!error.value || error.value.startsWith('读取失败')) error.value=''
    } catch(e) { if(token===request) error.value='读取失败 · '+messageOf(e) }
  }
  function messageOf(e:unknown) {return e instanceof Error?e.message:String(e)}
  async function apply(change:Change,done:()=>void) {
    if (working.value) return false
    request++
    working.value=true
    error.value=''
    try {
      shelf.value=await access(change)
      done()
      reconcile()
      remember()
      return true
    } catch(e) { error.value=messageOf(e);return false }
    finally { working.value=false }
  }
  async function save() {
    const item=note.value
    if(!item) return false
    const path=item.path,draft=drafts.get(path)
    if (!draft) {toast('文稿已保存');return true}
    const text=formatForDisk(draft.value,draft.base)
    const ok=await apply({op:'save',path,text,expected:draft.base},()=>{
      const current=drafts.get(path)
      if (current?.value===draft.value) drafts.delete(path)
      else if (current) current.base=text
      toast('已保存 · '+stem(path))
    })
    if(!ok) await refresh()
    return ok
  }
  function create(path:string,value:string,mode:View='source') {
    return apply({op:'save',path,expected:null,text:value},()=>open(path,mode))
  }
  function move(item:Note,to:string) {
    const path=item.path
    return apply({op:'move',path,expected:item.text,to},()=>{
      const draft=drafts.get(path)
      if (draft) {drafts.delete(path);drafts.set(to,draft)}
      const rename=(p:string)=>p===path?to:p
      tabs.value=tabs.value.map(rename)
      favorites.value=favorites.value.map(rename)
      writeCache(prefix+'stars',favorites.value)
      open(to,views[path])
      toast('已移至 '+to)
    })
  }
  function remove(item:Note) {
    if(drafts.has(item.path)) {error.value='请先保存文稿或放弃草稿，再移到回收站。';return false}
    return apply({op:'trash',path:item.path,expected:item.text},()=>{
      close(item.path)
      if(favorites.value.includes(item.path)) star(item.path)
      toast('已移至回收站')
    })
  }
  function restore(item:Note,to=vacant(shelf.value,item.path)) {
    return apply({op:'restore',path:item.path,to,expected:item.text},()=>{open(to);toast('已恢复 · '+to)})
  }
  async function importFiles(files:File[],folder:string) {
    let n=0
    for(const file of files) {
      if (!/\.(md|markdown|txt)$/i.test(file.name)) continue
      const path=vacant(shelf.value,folder+asMarkdown(file.name.replace(/\.(txt|markdown)$/i,'')))
      try { if(!await create(path,await file.text(),'read')) break; n++ }
      catch(e) {error.value=messageOf(e);break}
    }
    if(n) toast('已导入 '+n+' 份文稿')
  }
  function beforeUnload(event:BeforeUnloadEvent) {
    if(drafts.size) {event.preventDefault();event.returnValue=''}
  }
  watch(tabs,t=>writeCache(prefix+'tabs',t,true),{deep:true})
  watch(active,path=>{writeCache(prefix+'last',path,true);if(props.visible) selected(path)})
  watch(()=>props.path,path=>{if(ready.value && path && path!==active.value) open(path)})
  watch(()=>props.visible,visible=>{if(visible){void refresh();if(active.value && !props.path) selected(active.value)}})
  onMounted(()=>{
    void refresh()
    window.addEventListener('focus',refresh)
    window.addEventListener('beforeunload',beforeUnload)
    window.addEventListener('storage',refresh)
    import.meta.hot?.on('md2ppt:library',refresh)
  })
  onBeforeUnmount(()=>{
    clearTimeout(toastTimer)
    window.removeEventListener('focus',refresh)
    window.removeEventListener('beforeunload',beforeUnload)
    window.removeEventListener('storage',refresh)
    import.meta.hot?.off?.('md2ppt:library',refresh)
  })
  return {shelf,ready,working,error,notice,toast,active,tabs,favorites,drafts,cached,trash,notes,note,source,edited,diverged,partner,
    view,textOf,edit,discard,open,close,reopen,star,refresh,save,create,move,remove,restore,importFiles,
    makeFolder:(path:string)=>apply({op:'folder',path},()=>toast('已新建 '+path))}
}
