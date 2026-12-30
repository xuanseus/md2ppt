import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { resolve, basename } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { loadEnv, runnerImport } from 'vite'
import { buildPlayer, checkDocument, packDocument, save } from './player.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
async function load(file) {
  const {module}=await runnerImport(resolve(root,file),{root,configFile:false,envFile:false,logLevel:'error'})
  return module
}

// A one-document server. No directory listing, build output or editor API.
export async function serveDeck(html) {
  const server=createServer((req,res)=>{
    if (req.headers.host!=='127.0.0.1:'+server.address().port ||
        !['GET','HEAD'].includes(req.method) || req.url!=='/') {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'})
    res.end(req.method==='HEAD'?'':html)
  })
  await new Promise((ok,err)=>server.once('error',err).listen(0,'127.0.0.1',ok))
  return server
}

async function main([command,...args]) {
  if (command==='catalog'||command==='examples') {
    const {catalog,examples}=await load('src/authoring/catalog.ts')
    console.log(command==='catalog'?catalog():examples(args))
    return
  }
  if (command!=='show' || !args[0] || args.slice(1).some(a=>!['--motion','--no-serve'].includes(a)))
    throw new Error('用法 npm run md2ppt -- catalog | examples 名称… | show 文稿-ppt.md [--motion] [--no-serve]')
  const source=resolve(root,args[0])
  const motion=args.includes('--motion')
  if (motion && !/-ppt\.md$/i.test(source)) throw new Error('自动动效仅适用于已编排的 -ppt.md 文件，请保留原稿。')
  const assets=resolve(root,loadEnv('production',root,'VITE_').VITE_ASSETS_PATH || 'md/assets')
  const input=await readFile(source,'utf8')
  const markdown=motion ? (await load('src/authoring/design.ts')).autoMotion(input) : input
  await checkDocument(source,assets,markdown)
  const title=basename(source).replace(/(?:-ppt)?\.md$/i,'')
  const output=await packDocument(markdown,title,assets,await buildPlayer())
  if (await readFile(source,'utf8')!==input) throw new Error('文稿在生成过程中已改变，请检查最新内容并重试。')
  if (markdown!==input) await writeFile(source,markdown)
  await save(output)
  if (!args.includes('--no-serve')) {
    const server=await serveDeck(output.html)
    console.log('放映地址 http://127.0.0.1:'+server.address().port+'/#1')
    console.log('本机临时放映，按 Ctrl+C 结束。单文件 HTML 可独立使用。')
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
}
