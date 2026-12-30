import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import type { Plugin } from 'vite'
import { changeShelf, conflict, identity, under, validatePath, type Change, type Shelf } from '../src/library/model'

const bin='.md2ppt-trash'
const limit=8*1024*1024
const stat=(file:string)=>fs.lstatSync(file,{throwIfNoEntry:false})
function directory(base:string,parts:string[],create=false) {
  let current=base
  for (const part of ['',...parts]) {
    current=path.join(current,part)
    const s=stat(current)
    if (!s && create) fs.mkdirSync(current)
    else if (!s?.isDirectory() || s.isSymbolicLink()) throw new Error('无法访问文稿目录')
  }
  return current
}

export function localShelf(root:string, projectFile:string) {
  const relative=path.relative(root,projectFile)
  const project=relative.startsWith('..'+path.sep)||path.isAbsolute(relative)?'':relative.split(path.sep).join('/')
  const fixed=new Set([project,'components-ppt.md','追光手记-ppt.md'].map(identity))
  function list():Shelf {
    const result:Shelf={notes:[],folders:[],project}
    function visit(dir:string,prefix:string,trashed:boolean) {
      for(const entry of fs.readdirSync(dir,{withFileTypes:true})) {
        const relative=under(prefix,entry.name)
        if (entry.isSymbolicLink() || (!entry.isDirectory() && !/\.md$/i.test(entry.name))) continue
        try { validatePath(relative,entry.isDirectory()) } catch { continue }
        const file=path.join(dir,entry.name)
        const s=stat(file)
        if (!s || s.isSymbolicLink()) continue
        if (s.isDirectory()) {
          if (!trashed) result.folders.push(relative)
          visit(file,relative,trashed)
        } else if (s.isFile() && s.nlink===1 && s.size<=limit) {
          result.notes.push({path:relative,updated:s.mtimeMs,text:fs.readFileSync(file,'utf8'),
            fixed:!trashed && fixed.has(identity(relative)),trashed})
        }
      }
    }
    visit(directory(root,[]),'',false)
    if (stat(path.join(root,bin))?.isDirectory()) visit(directory(root,[bin]),'',true)
    return result
  }
  // Commands execute serially within one turn of the Vite event loop. New
  // destinations use exclusive creation, including moves and trash recovery.
  function apply(change:Change) {
    const before=list()
    const after=changeShelf(before,change)
    if (change.op==='folder') {
      directory(root,change.path.split('/'),true)
      return
    }
    const next=after.notes.at(-1)!
    if (Buffer.byteLength(next.text)>limit) throw new Error('单份 Markdown 不能超过 8 MB，请把媒体放在资源目录')
    const locate=(relative:string,trash=false)=>{
      const parts=relative.split('/')
      const name=parts.pop()!
      return path.join(directory(root,trash?[bin,...parts]:parts,true),name)
    }
    const target=locate(next.path,next.trashed)
    const source=locate(change.path,change.op==='restore')
    const verify=()=>{
      const s=stat(source)
      if (!s?.isFile() || s.nlink!==1 || fs.readFileSync(source,'utf8')!==change.expected) throw new Error(conflict)
      return s
    }
    if (change.op==='save' && change.expected!==null) {
      const {mode}=verify()
      const temp=path.join(path.dirname(target),'.md2ppt-'+randomUUID()+'.tmp')
      fs.writeFileSync(temp,next.text,{flag:'wx',mode})
      try { verify(); fs.renameSync(temp,target) }
      finally { if (stat(temp)) fs.unlinkSync(temp) }
    } else if (change.op==='save') {
      fs.writeFileSync(target,next.text,{flag:'wx'})
    } else {
      verify()
      fs.copyFileSync(source,target,fs.constants.COPYFILE_EXCL)
      verify()
      fs.unlinkSync(source)
    }
  }
  return {list,apply}
}

export function libraryPlugin(root:string, project:string):Plugin {
  return {
    name:'md2ppt-library',apply:'serve',
    configureServer(server) {
      const store=localShelf(root,project)
      let refresh:ReturnType<typeof setTimeout>
      server.watcher.on('all',(_,file)=>{
        if (!/\.md$/i.test(file) || !path.resolve(file).startsWith(root+path.sep)) return
        clearTimeout(refresh)
        refresh=setTimeout(()=>server.ws.send({type:'custom',event:'md2ppt:library',data:null}),120)
      })
      server.middlewares.use('/__md2ppt/library',async(req,res)=>{
        res.setHeader('Content-Type','application/json; charset=utf-8')
        res.setHeader('Cache-Control','no-store')
        res.setHeader('Cross-Origin-Resource-Policy','same-origin')
        const fail=(status:number,message:string)=>{res.statusCode=status;res.end(JSON.stringify({error:message}))}
        const {host,origin}=req.headers
        if (!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host||'') ||
            !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress||'') ||
            req.headers['x-md2ppt']!=='library' || (origin || req.method!=='GET') &&
            origin!=='http://'+host && origin!=='https://'+host) {
          fail(403,'请通过本机 localhost 或 127.0.0.1 打开文稿库')
          return
        }
        try {
          if (req.method==='POST' && req.headers['content-type']==='application/json') {
            const parts:Buffer[]=[]
            let length=0
            for await (const part of req) {
              length+=part.length
              if(length>limit*3) {fail(413,'请求过大，请把媒体放在资源目录');return}
              parts.push(part)
            }
            store.apply(JSON.parse(Buffer.concat(parts).toString('utf8')))
          } else if(req.method!=='GET'){fail(405,'不支持的操作');return}
          res.end(JSON.stringify(store.list()))
        } catch(error) {
          if (error instanceof Error && !('code' in error) && !(error instanceof SyntaxError))
            fail(409,error.message)
          else fail(400,'读写失败，请检查文件名、权限和同名文件。')
        }
      })
    },
  }
}
