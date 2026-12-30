import { computed, nextTick, ref, watch, type Ref } from 'vue'
import { format, replaceRange, selection, type Selection } from './format'
import type { Format } from './keys'
import type { useShelf } from './useShelf'

interface History {undo:Selection[];redo:Selection[];start:number;end:number;scroll:number}
export function useWriter(shelf:ReturnType<typeof useShelf>, editor:Readonly<Ref<HTMLTextAreaElement|null>>,locate:(line:number)=>void) {
  const {source,edit,view,active}=shelf
  const typewriter=ref(false)
  const newHistory=():History=>({undo:[],redo:[],start:0,end:0,scroll:0})
  const memory=new Map<string,History>()
  const history=ref(newHistory())
  function current():Selection {
    const el=editor.value
    return el && el.value===source.value?selection(el):
      {text:source.value,start:Math.min(source.value.length,history.value.start),end:Math.min(source.value.length,history.value.end)}
  }
  function caret() {
    const el=editor.value
    if(!el || view.value==='read') return
    const s=selection(el)
    Object.assign(history.value,{start:s.start,end:s.end,scroll:el.scrollTop})
    locate(s.text.slice(0,s.start).split('\n').length)
  }
  // Mirror only when jumping/searching or keeping the active line centered.
  // Wrapped lines in CJK prose can occupy several display rows.
  function reveal() {
    const el=editor.value
    if (!el) return
    // A div wraps punctuation differently from a native textarea, especially
    // after hundreds of lines of mixed Chinese, Markdown and source code.
    const mirror=el.cloneNode(false) as HTMLTextAreaElement
    mirror.removeAttribute('id')
    mirror.removeAttribute('aria-label')
    mirror.setAttribute('aria-hidden','true')
    mirror.tabIndex=-1
    Object.assign(mirror.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',
      width:el.getBoundingClientRect().width+'px',height:'1px',paddingBottom:'0',overflowY:'scroll'})
    mirror.value=el.value.slice(0,el.selectionStart)+'\u200b'
    el.parentElement?.append(mirror)
    const y=mirror.scrollHeight-parseFloat(getComputedStyle(el).lineHeight)
    mirror.remove()
    el.scrollTop=Math.max(0,y-el.clientHeight*(typewriter.value ? .48 : .26))
  }
  function select(start:number,end=start,focus=true,scroll=false) {
    const el=editor.value
    if(!el) return
    if(focus) el.focus({preventScroll:true})
    el.setSelectionRange(start,end)
    if(scroll||typewriter.value) reveal()
    caret()
  }
  function gotoLine(line:number,focus=true) {
    const offset=line<=1?0:source.value.split('\n').slice(0,line-1).join('\n').length+1
    select(offset,offset,focus,true)
  }
  async function begin() {
    if(view.value==='read') view.value='source'
    await nextTick()
    select(history.value.start,history.value.end)
  }
  function snapshot(s:Selection) {
    const h=history.value
    h.undo.push(s)
    if(h.undo.length>100) h.undo.shift()
    h.redo=[]
  }
  let previous:Selection|undefined
  function beforeInput(e:InputEvent) {
    if(!e.isComposing && editor.value) previous=selection(editor.value)
  }
  function input(e:Event) {
    const el=e.target as HTMLTextAreaElement
    if ((e as InputEvent).isComposing) return
    if(el.value!==source.value) {
      snapshot(previous?.text===source.value?previous:current())
      edit(el.value)
    }
    previous=undefined
    caret()
    if(typewriter.value) reveal()
  }
  async function apply(next:Selection,record=true,scroll=false) {
    if(source.value!==next.text) {
      if(record) snapshot(current())
      edit(next.text)
    }
    await nextTick()
    select(next.start,next.end,true,scroll)
  }
  async function action(id:Format) {
    if(view.value==='read') await begin()
    await apply(format(id,current()))
  }
  async function undo(redo=false) {
    const h=history.value
    const next=(redo?h.redo:h.undo).pop()
    if(!next) return
    if(view.value==='read') await begin()
    const stack=redo?h.undo:h.redo
    stack.push(current())
    await apply(next,false,true)
  }
  watch(active,async(path,old)=>{
    if(old) memory.set(old,history.value)
    history.value=memory.get(path)??newHistory()
    previous=undefined
    await nextTick()
    if (editor.value && view.value!=='read') {
      editor.value.scrollTop=history.value.scroll
      select(history.value.start,history.value.end,false)
    }
  },{flush:'pre'})
  const finding=ref(false),replacing=ref(false),needle=ref(''),replacement=ref(''),index=ref(0)
  const matches=computed(()=>{
    const result:number[]=[]
    if(!needle.value) return result
    const target=source.value.toLowerCase(),term=needle.value.toLowerCase()
    for(let i=target.indexOf(term);i>=0;i=target.indexOf(term,i+term.length)) result.push(i)
    return result
  })
  function find(offset=0) {
    const n=matches.value.length
    if(!n) return
    index.value=((index.value+offset)%n+n)%n
    const start=matches.value[index.value]
    select(start,start+needle.value.length,false,true)
  }
  watch(needle,()=>{index.value=0;find()})
  function replace(all=false) {
    if (!matches.value.length) return
    const at=matches.value[index.value]??matches.value[0]
    const result=replaceRange({text:source.value,start:at,end:at+needle.value.length},replacement.value)
    if(all) {
      const pieces:string[]=[]
      let start=0
      for(const pos of matches.value) {
        pieces.push(source.value.slice(start,pos),replacement.value)
        start=pos+needle.value.length
      }
      result.text=pieces.join('')+source.value.slice(start)
      result.end=result.start=0
    }
    void apply(result,true,true).then(()=>{index.value=0;find()})
  }
  watch(active,()=>{finding.value=false;needle.value=''})
  return {history,typewriter,current,caret,reveal,select,gotoLine,begin,beforeInput,input,apply,action,undo,
    finding,replacing,needle,replacement,index,matches,find,replace}
}
