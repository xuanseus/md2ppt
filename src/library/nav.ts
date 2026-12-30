import { fileName, folderOf, stem, type Note } from './model'
import type { useShelf } from './useShelf'
export type Store=ReturnType<typeof useShelf>
export type Popup='new'|'duplicate'|'folder'|'move'|'discard'|'remove'|'quick'|'trash'|'keys'
export type FilesView='tree'|'articles'|'stars'
export function shortName(path:string) {
  const name=stem(path).replace(/-ppt$/i,'')
  if (name.length>18 && name.split('-').length>=3) return name.split('-').slice(-2).join(' · ')
  return name
}
export function directoryItems(folders:string[],notes:Note[],folded:Set<string>,project:string) {
  const items:{path:string;depth:number;note?:Note}[]=[]
  const sort=(a:string,b:string)=>fileName(a).localeCompare(fileName(b),'zh-Hans-CN',{numeric:true})
  function descend(folder:string,depth:number) {
    for(const sub of folders.filter(p=>folderOf(p)===folder).sort(sort)) {
      items.push({path:sub,depth})
      if(!folded.has(sub)) descend(sub,depth+1)
    }
    for(const note of notes.filter(n=>folderOf(n.path)===folder)
      .sort((a,b)=>Number(b.path===project)-Number(a.path===project)||sort(a.path,b.path)))
      items.push({path:note.path,note,depth})
  }
  descend('',0)
  return items
}
