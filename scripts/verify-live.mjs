import assert from 'node:assert/strict'
import { mkdtemp, writeFile, unlink, rmdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createServer } from 'vite'

// Run in a separate process. The project .env and real presentation are never edited.
const root = fileURLToPath(new URL('../',import.meta.url))
const fixture = await mkdtemp(join(tmpdir(),'md2ppt-test-'))
const fileName = '预览 测试.md'
const markdown = join(fixture,fileName)
const image = join(fixture,'示例 图.svg')
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50"></svg>'
let server
try {
  await writeFile(markdown,'# 初始页面')
  await writeFile(image,svg)
  process.env.VITE_MD_FILE_PATH = markdown
  process.env.VITE_ASSETS_PATH = fixture
  server = await createServer({
    root,
    server:{ open:false, host:'127.0.0.1', port:0 },
    optimizeDeps:{ noDiscovery:true,include:[] },
    logLevel:'error',
  })
  await server.listen()
  const port = server.httpServer.address().port
  const url = 'http://127.0.0.1:'+port+'/__md2ppt/library'
  const headers = { 'X-MD2PPT':'library', 'Content-Type':'application/json' }
  assert.equal((await fetch(url)).status,403)
  assert.equal((await fetch(url,{method:'POST',headers,body:'{}'})).status,403)
  assert.equal((await fetch(url,{headers:{...headers,Origin:'https://example.com'}})).status,403)
  const shelf = await fetch(url,{headers})
  assert.equal(shelf.status,200)
  assert.equal(shelf.headers.get('cache-control'),'no-store')
  assert.ok(Array.isArray((await shelf.json()).notes))
  const runtime = await fetch('http://127.0.0.1:'+port+'/__md2ppt/player')
  assert.equal(runtime.status,200)
  const template = await runtime.text()
  assert.ok(template.includes('<!--md2ppt-presentation-->'))
  for (const unexpected of [root.replaceAll('\\','/'),'__VUE_HMR_RUNTIME__','.studio-bar','/@vite/client',fileName,
    '__md2ppt/library','.v-files-switch','md2ppt:library:']) {
    assert.ok(!template.includes(unexpected),'独立放映器包含开发或文稿信息 '+unexpected)
  }
  const asset = await fetch('http://127.0.0.1:'+port+'/assets/'+encodeURIComponent('示例 图.svg'))
  assert.equal(asset.status,200)
  assert.equal(await asset.text(),svg)
  const before = await server.ssrLoadModule('virtual:slides')
  assert.equal(before.default,'# 初始页面')
  assert.equal(before.fileName,fileName)
  const after = '# 这是更新后的内容\n\n:::metric {value: 34}\n:::'
  let notify
  const changed = new Promise(resolve => { notify = resolve })
  const send = server.ws.send.bind(server.ws)
  server.ws.send = (...args) => {
    const event = args[0]
    if (event?.type === 'custom' && event.event === 'md2ppt:document' && event.data === after) notify()
    return send(...args)
  }
  await writeFile(markdown,after)
  let timer
  try {
    await Promise.race([changed, new Promise((_,reject) => {
      timer = setTimeout(()=>reject(new Error('未收到文稿热更新事件')),8000)
    })])
  } finally { clearTimeout(timer) }
  console.log('已验证独立文稿、带空格的中文资源路径和实际文件保存触发的 HMR。')
} finally {
  await server?.close()
  for(const file of [markdown,image]) await unlink(file).catch(e=>{if(e.code!=='ENOENT') throw e})
  await rmdir(fixture)
}
