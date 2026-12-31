import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { JSDOM, VirtualConsole } from 'jsdom'
import { loadEnv, runnerImport } from 'vite'

// Static checks only. Parse scripts without executing the application or author content.
const root = fileURLToPath(new URL('../',import.meta.url))
const out = resolve(root,'dist')
const env = loadEnv('production',root,'VITE_')
const source = resolve(root,env.VITE_MD_FILE_PATH || 'md/components-ppt.md')
const assetsDir = resolve(root,env.VITE_ASSETS_PATH || 'md/assets')
const { module: pack } = await runnerImport(resolve(root,'src/export/package.ts'),{ root, configFile:false })
const input = await readFile(source,'utf8')
const icon = await readFile(resolve(root,'public/favicon.png'))
const iconUrl = 'data:image/png;base64,' + icon.toString('base64')

for (const file of ['index.html','studio.html']) {
  const parseErrors = []
  const virtualConsole = new VirtualConsole().on('jsdomError', error => {
    parseErrors.push(error.cause?.message ?? error.message)
  })
  const { window } = new JSDOM(await readFile(resolve(out,file),'utf8'), { virtualConsole })
  assert.deepEqual(parseErrors, [], file + ' 内嵌内容解析失败')
  const { document } = window
  assert.ok(document.querySelector('link[rel="icon"]')?.getAttribute('href') === iconUrl, file + ' 项目图标未内嵌')
  assert.ok(document.getElementById('app'),'缺少应用容器')
  assert.equal(document.querySelectorAll('script[src],link[rel="stylesheet"],link[rel="modulepreload"]').length,0,'构建仍需外部脚本或样式')
  const scripts = document.querySelectorAll('script[type=module]')
  assert.equal(scripts.length,1,'需要一个完整的内嵌脚本')
  const script = scripts[0].textContent
  const parsed = spawnSync(process.execPath,['--check','--input-type=module'],{input:script,encoding:'utf8'})
  assert.equal(parsed.status,0,parsed.stderr?.slice(-400) || '内嵌脚本语法错误')
  const css = document.querySelector('style')?.textContent
  assert.ok(css?.includes('.md-stage'),'缺少放映样式')
  assert.ok(!script.includes('__md2ppt/library'),file+' 包含仅供本机开发的文稿库接口')
  assert.equal(css.includes('.v-files-switch'),file==='studio.html','文稿库界面只能出现在编辑台')
  const han = await readFile(resolve(root,'src/fonts/md2ppt-han.woff2'))
  assert.ok(css.includes('data:font/woff2;base64,' + han.toString('base64')), file + ' 思源黑体子集未完整内嵌')
  for (const name of ['summit','lake','ridge']) {
    const bytes = await readFile(resolve(root,'src/assets/'+name+'.webp'))
    assert.ok(script.includes('data:image/webp;base64,'+bytes.toString('base64')),name+' 图片未内嵌')
  }
  if (file==='index.html') {
    assert.equal(document.scripts.length,2)
    assert.match(document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content ?? '',/default-src 'none'/)
    for (const unexpected of [root.replaceAll('\\','/'),'__VUE_HMR_RUNTIME__','/@vite/client','__md2ppt/player']) {
      assert.ok(!script.includes(unexpected),'放映器不应依赖开发环境 '+unexpected)
    }
    assert.ok(!css.includes('.studio-bar') && !script.includes('virtual:slides') && !script.includes('md2ppt:document'))
    const data = JSON.parse(document.querySelector('script#md2ppt-data[type="application/json"]').textContent)
    assert.equal(data.markdown,input)
    assert.equal(document.title,data.title)
    const { pages, paths } = pack.planExport(input,document)
    assert.deepEqual(Object.keys(data.assets),paths)
    for (const name of paths) {
      assert.match(data.assets[name],/^data:(?:image|audio|video)\/[\w+.-]+;base64,/)
      const bytes = await readFile(resolve(assetsDir,name))
      assert.ok(bytes.equals(Buffer.from(data.assets[name].split(',')[1],'base64')),name+' 媒体内容不完整')
    }
    console.log('独立放映版包含 '+pages+' 页和 '+paths.length+' 项本地媒体，未加载编辑台。')
  } else {
    assert.equal(document.scripts.length,1)
    assert.ok(css.includes('.studio-bar') && script.includes('导出 HTML'),'缺少工作台或导出功能')
    assert.ok(script.includes(basename(source)),'未嵌入项目文件名')
  }
  window.close()
}
assert.deepEqual(await readFile(resolve(out,basename(source))),await readFile(source),'文稿副本与源文件不一致')
const launcher=process.platform==='win32'?'start.bat':process.platform==='darwin'?'start.command':'start.sh'
assert.ok((await stat(resolve(out,launcher))).size>0 && (await readFile(resolve(out,launcher),'utf8')).includes('studio.html'),'缺少实时编辑启动脚本')
console.log('已核对两个入口的内嵌脚本和样式、示例图片、文稿副本和启动脚本。')
