import { renderMarkdown, plainLabel } from '../engine/markdown'
import { codeFence } from '../engine/syntax'
import { asMarkdown, folderOf, identity, stem, under, type Note } from './model'

const reference=/(?<!\\)\[\[([^[\]|\n]+)(?:\|([^[\]\n]+))?\]\]/g
export function resolveNote(target:string, from:string, notes:Note[]) {
  const term=identity(asMarkdown(target.trim()))
  const sameDir=identity(under(folderOf(from),term))
  const match=notes.find(n=>identity(n.path)===sameDir)??notes.find(n=>identity(n.path)===term)
  if (match || term.includes('/')) return match
  const candidates=notes.filter(n=>identity(stem(n.path))===identity(stem(term)))
  return candidates.length===1?candidates[0]:undefined
}
function inText(source:string,fn:(text:string)=>string) {
  let fence=''
  return source.split('\n').map(line=>{
    const before=fence
    fence=codeFence(line,fence)
    if (before || fence) return line
    return line.split(/(`+[^`]*`+)/).map((s,i)=>i%2?s:fn(s)).join('')
  }).join('\n')
}
export function linksOf(source:string) {
  const links=new Set<string>()
  if (source.includes('[[')) inText(source,s=>{
    for(const m of s.matchAll(reference)) links.add(m[1].trim())
    return s
  })
  return [...links]
}
export function slideSyntax(source:string) {
  let fence=''
  for(const line of source.split('\n')) {
    const before=fence
    fence=codeFence(line,fence)
    if (!before && !fence && /^(?::::[a-z][\w-]*(?:\s|$)|#{1,6}\s+.*\{.*\b(?:layout|transition|anim)\s*[:：])/.test(line))
      return true
  }
  return false
}
export function forSlides(source:string) {
  if (!source.includes('[[')) return source
  return inText(source,s=>s.replace(reference,(_,name:string,alias?:string)=>alias?.trim()||stem(name.trim())))
}
export function readingHtml(source:string,from:string,notes:Note[]) {
  const template=document.createElement('template')
  template.innerHTML=renderMarkdown(source)
  // Operate on text after sanitization, never interpolate filenames into HTML.
  const walk=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT)
  const nodes:Text[]=[]
  for(let n=walk.nextNode();n;n=walk.nextNode())
    if(n.textContent?.includes('[[') && !n.parentElement?.closest('code,pre,a')) nodes.push(n as Text)
  for (const node of nodes) {
    const text=node.data
    const fragment=document.createDocumentFragment()
    let prev=0
    for (const m of text.matchAll(reference)) {
      const target=resolveNote(m[1],from,notes)
      const link=document.createElement('button')
      link.type='button'
      link.textContent=m[2]?.trim()||stem(m[1].trim())
      link.title=target?.path??'未找到唯一的文稿'
      if (target) link.dataset.note=target.path
      else link.disabled=true
      fragment.append(text.slice(prev,m.index),link)
      prev=m.index!+m[0].length
    }
    fragment.append(text.slice(prev))
    node.replaceWith(fragment)
  }
  return template.innerHTML
}
export function headings(source:string) {
  const items:{title:string;line:number;depth:number}[]=[]
  let fence=''
  for (const [idx,line] of source.split('\n').entries()) {
    const before=fence
    fence=codeFence(line,fence)
    const h=!before && !fence && line.match(/^ {0,3}(#{1,6})\s+(.+)$/)
    if(h) items.push({title:plainLabel(forSlides(h[2])),line:idx+1,depth:h[1].length})
  }
  return items
}
export function searchNotes(notes:Note[],term:string,textOf:(n:Note)=>string) {
  const query=identity(term.trim())
  return notes.flatMap(note=>{
    if(!query || identity(note.path).includes(query)) return [{note,excerpt:''}]
    const source=textOf(note)
    const at=identity(source).indexOf(query)
    return at===-1?[]:[{note,excerpt:source.slice(Math.max(0,at-14),at+query.length+24).replace(/\s+/g,' ')}]
  }).sort((a,b)=>Number(!!a.excerpt)-Number(!!b.excerpt)||b.note.updated-a.note.updated)
}
