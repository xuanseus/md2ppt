/** Shared by the local development server and the standalone editor. */
export interface Note {
  path:string
  text:string
  updated:number
  fixed?:boolean
  trashed?:boolean
}
export interface Shelf { notes:Note[]; folders:string[]; project:string }
export type Change =
  | {op:'folder';path:string}
  | {op:'save';path:string;expected:string|null;text:string}
  | {op:'move'|'restore';path:string;expected:string;to:string}
  | {op:'trash';path:string;expected:string}

export const fileName = (path:string) => path.split('/').at(-1) || ''
export const stem = (path:string) => fileName(path).replace(/\.md$/i,'')
export const folderOf = (path:string) => path.slice(0,Math.max(0,path.lastIndexOf('/')))
export const under = (dir:string,name:string) => dir ? dir+'/'+name : name
export const isDeck = (path:string) => /-ppt\.md$/i.test(path)
export const asMarkdown = (name:string) => /\.md$/i.test(name) ? name : name+'.md'
export const paired = (path:string) => isDeck(path) ? path.replace(/-ppt\.md$/i,'.md') : path.replace(/\.md$/i,'-ppt.md')
export const clean = (s:string) => s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
export const formatForDisk = (s:string,base:string) => (base.startsWith('\uFEFF')?'\uFEFF':'') +
  (base.includes('\r\n') ? s.replace(/\n/g,'\r\n') : s)
export const identity = (s:string) => s.normalize('NFC').toLowerCase()
export const conflict = '文稿在其他地方有更新。请刷新后核对内容，或将当前草稿另存为新文稿。'

export function validatePath(path:string,folder=false) {
  if (typeof path!=='string' || !path || path.split('/').some(p=>
    !p || p!==p.trim() || /^[.]|[.]$|[\\<>:"|?*\u0000-\u001f]/.test(p) ||
    /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i.test(p) || /^assets$/i.test(p)) ||
    (!folder && (!/\.md$/i.test(path) || !stem(path).trim())))
    throw new Error('请填写有效的相对路径。使用 / 分隔文件夹，避开隐藏文件、assets 和保留字符。')
  return path
}
export function ancestors(path:string) {
  const parts=path.split('/')
  return parts.slice(0,-1).map((_,i)=>parts.slice(0,i+1).join('/'))
}
export function vacant(shelf:Shelf, path:string) {
  let next=path
  for(let i=2;shelf.notes.some(n=>!n.trashed && identity(n.path)===identity(next));i++)
    next=path.replace(/(-ppt)?\.md$/i,(_,suffix)=>' '+i+(suffix??'')+'.md')
  return next
}

// Validate against the current snapshot, never a path supplied by a previous
// client session. A trash entry and an active note may share a relative path.
export function changeShelf(shelf:Shelf, change:Change):Shelf {
  if (!change || !['folder','save','move','restore','trash'].includes(change.op))
    throw new Error('不支持的文稿操作')
  const {notes,folders}=shelf
  const path=validatePath(change.path,change.op==='folder')
  const folderKeys=new Set(folders.map(identity))
  const activeKeys=new Set(notes.filter(n=>!n.trashed).map(n=>identity(n.path)))
  const withFolders=(paths:string[])=>{
    if (paths.some(p=>activeKeys.has(identity(p)))) throw new Error('路径中有同名文稿')
    return [...folders,...paths.filter(p=>!folderKeys.has(identity(p)))]
  }
  if (change.op==='folder') {
    if (folderKeys.has(identity(path))) throw new Error('已有同名文件夹')
    return {...shelf,folders:withFolders([...ancestors(path),path])}
  }
  const old=notes.find(n=>n.path===path && !!n.trashed===(change.op==='restore'))
  const create=change.op==='save' && change.expected===null
  if (!create && (!old || old.text!==change.expected)) throw new Error(conflict)
  if (change.op!=='save' && old?.fixed) throw new Error('项目正在引用此文稿，请先另存为副本')
  if (change.op==='save' && typeof change.text!=='string') throw new Error('缺少文稿内容')
  const target=change.op==='move'||change.op==='restore' ? validatePath(change.to) : path
  const trash=change.op==='trash'
  if (trash) {
    if (notes.some(n=>n.trashed && identity(n.path)===identity(path))) throw new Error('回收站里已有同名文稿，请先将它恢复到其他位置')
  } else if ((create || change.op!=='save') && (activeKeys.has(identity(target)) || folderKeys.has(identity(target)))) {
    throw new Error('已有同名文稿或文件夹')
  }
  const note:Note={...old,path:target,updated:Date.now(),trashed:trash,text:change.op==='save'?change.text:old!.text}
  return {...shelf,folders:trash?folders:withFolders(ancestors(target)),notes:[...notes.filter(n=>n!==old),note]}
}
