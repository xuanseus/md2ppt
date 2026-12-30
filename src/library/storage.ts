import { changeShelf, type Change, type Shelf } from './model'

export const connected=import.meta.env.DEV
const endpoint='./__md2ppt/library'
export function readCache<T>(key:string,fallback:T,session=false):T {
  try {
    const json=(session ? sessionStorage : localStorage).getItem(key)
    return json ? JSON.parse(json)??fallback : fallback
  } catch { return fallback }
}
export function writeCache(key:string,value:unknown,session=false) {
  try {
    const store=session?sessionStorage:localStorage
    store.setItem(key,JSON.stringify(value))
    return true
  } catch { return false }
}

export function repository(project:string,initial:string) {
  const file=project+'.md'
  const prefix='md2ppt:library:'+(connected?'project:':'local:')+file+':'
  const offline:Shelf={project:file,folders:[],notes:[{path:file,text:initial,updated:0}]}
  async function local(change?:Change):Promise<Shelf> {
    const current=readCache(prefix+'files',offline)
    if (!change) return current
    const next=changeShelf(current,change)
    if (!writeCache(prefix+'files',next)) throw new Error('浏览器存储不足或已停用，请下载 Markdown 保留修改')
    return next
  }
  async function projectFiles(change?:Change):Promise<Shelf> {
    const response=await fetch(endpoint,{
      method:change?'POST':'GET',cache:'no-store',
      headers:{'X-MD2PPT':'library','Content-Type':'application/json'},
      body:change ? JSON.stringify(change) : undefined,
    })
    if (!response.headers.get('content-type')?.includes('application/json'))
      throw new Error('未连接文稿库，请重启项目的开发服务器')
    const data=await response.json()
    if(!response.ok) throw new Error(data.error||'暂时无法读取文稿库')
    return data
  }
  return {prefix,access:import.meta.env.DEV ? projectFiles : local}
}
