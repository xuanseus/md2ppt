import type { Format } from './keys'
export type Selection={text:string;start:number;end:number}
export function selection(el:HTMLTextAreaElement):Selection {
  return {text:el.value,start:el.selectionStart,end:el.selectionEnd}
}
export function replaceRange(s:Selection,paste:string,start=paste.length,end=start):Selection {
  return {text:s.text.slice(0,s.start)+paste+s.text.slice(s.end),start:s.start+start,end:s.start+end}
}
const brackets:Partial<Record<Format,string[]>>={
  bold:['**','**','粗体'], italic:['*','*','斜体'], code:['`','`','代码'],
  underline:['<u>','</u>','下划线'], strike:['~~','~~','删除线'],
}
function strip(value:string) {
  return value.replace(/!?\[([^\]\n]*)\]\([^)\n]*\)/g,'$1')
    .replace(/(?:\*\*|~~|<u>|<\/u>|`)/gi,'').replace(/\*([^*\n]+)\*/g,'$1')
    .replace(/^([ \t]*)(?:#{1,6}|[-+*>]|\d+\.)[ \t]+/gm,'$1')
}
function lines({text,start,end}:Selection) {
  const from=start===0?0:text.lastIndexOf('\n',start-1)+1
  const last=end>start && text[end-1]==='\n' ? end-1 : end
  const to=text.indexOf('\n',last)
  return {text,start:from,end:to===-1?text.length:to}
}

export function format(id:Format,s:Selection):Selection {
  const {text,start,end}=s
  const part=text.slice(start,end)
  const pair=brackets[id]
  if (pair) {
    const [left,right,hint]=pair
    const selected=part || hint
    const surrounding=start>=left.length && text.slice(start-left.length,start)===left && text.startsWith(right,end)
      && (id!=='italic' || text[start-2]!=='*' || text[end+1]!=='*')
    if (surrounding)
      return replaceRange({...s,start:start-left.length,end:end+right.length},part,0,part.length)
    if (part.length>=left.length+right.length && part.startsWith(left) && part.endsWith(right) &&
        (id!=='italic' || !part.startsWith('**'))) {
      const inner=part.slice(left.length,-right.length)
      return replaceRange(s,inner,0,inner.length)
    }
    return replaceRange(s,left+selected+right,left.length,left.length+selected.length)
  }
  if (id==='word' || id==='removeWord') {
    let a=start,b=end
    if (a===b) {
      const word=/[\p{L}\p{N}_-]/u
      while (a>0 && word.test(text[a-1])) a--
      while (b<text.length && word.test(text[b])) b++
    }
    const range={text,start:a,end:b}
    return id==='word'?range:replaceRange(range,'')
  }
  if (id==='link' || id==='image') {
    const url=/^https?:\/\/\S+$/.test(part)
    const title=url||!part?(id==='image'?'图片说明':'链接文字'):part
    const prefix=(id==='image'?'![':'[')+title+']('
    const target=url?part:id==='image'?'./assets/':'https://'
    const offset=prefix.length-title.length-2
    return replaceRange(s,prefix+target+')',url?offset:prefix.length,url?offset+title.length:prefix.length+target.length)
  }
  if (id==='table'||id==='math'||id==='fence') {
    const left=start>0 && text[start-1]!=='\n'?'\n':''
    const right=end===text.length || text[end]!=='\n'?'\n':''
    if (id==='table') {
      const name=part.replace(/\n/g,' ')||'列一'
      return replaceRange(s,left+'| '+name+' | 列二 |\n| --- | --- |\n|  |  |'+right,left.length+2,left.length+2+name.length)
    }
    const marker=id==='math'?'$$':part.includes('```')?'~~~~':'```'
    const content=part || (id==='math'?'x = y':'')
    const prefix=left+marker+'\n'
    return replaceRange(s,prefix+content+'\n'+marker+right,prefix.length,prefix.length+content.length)
  }
  if(id==='clear' && part) return replaceRange(s,strip(part),0,strip(part).length)
  const range=lines(s)
  if (id==='line') return range
  const block=text.slice(range.start,range.end)
  const old=block.split('\n')
  const list=id==='ul'||id==='ol'
  const remove=list && old.every(l=>(id==='ol'?/^\s*\d+\.\s/:/^\s*[-*+]\s/).test(l))
  const unquote=id==='quote' && old.every(l=>/^\s*>/.test(l))
  const next=old.map((line,i)=>{
    if (id==='clear') return strip(line)
    if (id==='indent') return '  '+line
    if (id==='outdent') return line.replace(/^(?: {1,2}|\t)/,'')
    if (id==='quote') return unquote?line.replace(/^(\s*)> ?/,'$1'):'> '+line
    if (list) {
      const marker=remove?'':id==='ul'?'- ':String(i+1)+'. '
      return line.replace(/^(\s*)(?:(?:[-*+]|\d+\.)\s+)?/,'$1'+marker)
    }
    const level=line.match(/^#{1,6}(?=\s|$)/)?.[0].length??0
    const n=id==='up'?Math.min(6,level+1):id==='down'?Math.max(0,level-1):Number(id.slice(1))
    return (n?'#'.repeat(n)+' ':'')+line.replace(/^#{1,6}(?:\s+|$)/,'')
  })
  const result=next.join('\n')
  if (start!==end) return replaceRange(range,result,0,result.length)
  const caret=Math.max(0,Math.min(result.length,start-range.start+result.length-block.length))
  return replaceRange(range,result,caret)
}
