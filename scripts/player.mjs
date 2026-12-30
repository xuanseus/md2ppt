import { readFile, realpath, mkdir, writeFile, stat } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { resolve, basename, relative, isAbsolute, dirname } from 'node:path'
import { build, loadEnv, runnerImport } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import vue from '@vitejs/plugin-vue'

const root = fileURLToPath(new URL('../', import.meta.url))
// All runtime dependencies must be inline. References opened by the audience
// in a separate tab still work. A presentation never polls a document server.
const offlinePolicy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'"

/** A second entry point imports only the renderer and player. No studio,
 * document server, environment values or user's Markdown go into the template. */
export async function buildPlayer() {
  // Vue's SFC compiler reads NODE_ENV at startup. The CLI and the dev server
  // must build the same production runtime, without devtools or source paths.
  if (process.env.NODE_ENV !== 'production') {
    const { stdout } = await promisify(execFile)(process.execPath,[resolve(root,'scripts/player.mjs'),'--shell'], {
      env:{ ...process.env, NODE_ENV:'production' }, windowsHide:true, encoding:'utf8', maxBuffer:32*1024*1024,
    })
    if (!stdout.startsWith('<!doctype html>')) throw new Error('独立放映器构建异常。')
    return stdout
  }
  const output = await build({
    root, mode: 'production', configFile: false, envFile: false, publicDir: false, base: './', logLevel: 'error',
    plugins: [
      vue(),
      {
        name: 'md2ppt-player-entry',
        transformIndexHtml: {
          order:'pre',
          handler(html) {
            return html.replace('/src/main.ts', '/src/player/standalone.ts')
              .replace('<meta charset="UTF-8">', `$&\n    <meta http-equiv="Content-Security-Policy" content="${offlinePolicy}">`)
              .replace('<body>', '<body>\n    <!--md2ppt-presentation-->')
          },
        },
      },
      viteSingleFile(),
    ],
    build: { write: false, modulePreload: false, assetsInlineLimit: Number.MAX_SAFE_INTEGER, reportCompressedSize: false },
  })
  const html = (Array.isArray(output) ? output[0] : output).output.find(file => file.fileName === 'index.html')?.source
  if (typeof html !== 'string' || !html.includes('<!--md2ppt-presentation-->'))
    throw new Error('未能构建独立放映器。')
  return html
}

async function assetFile(assetsDir, name) {
  try {
    const base = await realpath(assetsDir)
    const file = await realpath(resolve(base, name))
    const rel = relative(base, file)
    if (isAbsolute(rel) || rel.startsWith('..')) throw new Error('资源超出目录')
    return file
  } catch (cause) { throw new Error('无法读取本地媒体 ./assets/' + name, { cause }) }
}

async function loadAsset(assetsDir, name) {
  return (await readFile(await assetFile(assetsDir, name))).toString('base64')
}

export async function checkDocument(source, assetsDir, markdown) {
  const { JSDOM } = await import('jsdom')
  const { module: { checkDeck } } = await runnerImport(resolve(root,'src/export/check.ts'), {
    root, configFile:false, envFile:false, logLevel:'error',
  })
  const { window } = new JSDOM()
  try {
    const report = checkDeck(markdown ?? await readFile(source,'utf8'),window.document)
    const problems = report.issues.map(item => '第 ' + item.line + ' 行 · ' + item.message)
    for (const name of report.paths) {
      try {
        const file = await stat(await assetFile(assetsDir, name))
        if (!file.isFile() || !file.size) problems.push('本地媒体为空或不是文件 ./assets/' + name)
      } catch { problems.push('无法读取本地媒体 ./assets/' + name) }
    }
    console.log(basename(source) + ' · ' + report.pages + ' 页 · ' + report.cues + ' 次页内推进 · ' +
      report.components + ' 种组件 · ' + report.paths.length + ' 项本地媒体')
    if (problems.length) throw new Error(problems.join('\n'))
  } finally { window.close() }
}

export async function packProject(source, assetsDir, shell) {
  const markdown = await readFile(source,'utf8')
  const title = basename(source).replace(/(?:-ppt)?\.md$/i, '')
  return packDocument(markdown, title, assetsDir, shell)
}

export async function packDocument(markdown, title, assetsDir, shell) {
  const { JSDOM } = await import('jsdom')
  const { module: pack } = await runnerImport(resolve(root,'src/export/package.ts'), {
    root, configFile: false, envFile: false, logLevel: 'error',
  })
  const { window } = new JSDOM()
  try {
    const { pages, paths } = pack.planExport(markdown,window.document)
    const assets = await pack.packMedia(paths,name => loadAsset(assetsDir,name))
    const html = pack.renderPresentation(shell, { title, markdown, assets, theme: 'sunset-dark', scene: 'auto' })
    return { html, title, pages, assets }
  } finally { window.close() }
}

async function main() {
  if (process.argv[2] === '--shell') {
    process.stdout.write(await buildPlayer())
    return
  }
  const env = loadEnv('production',root,'VITE_')
  const check = process.argv[2] === '--check'
  const source = resolve(root,process.argv[check ? 3 : 2] || env.VITE_MD_FILE_PATH || 'md/components-ppt.md')
  const assets = resolve(root,env.VITE_ASSETS_PATH || 'md/assets')
  if (check) return checkDocument(source, assets)
  const shell = await buildPlayer()
  if (process.argv[2] === '--gallery') {
    const { module: { tourSource } } = await runnerImport(resolve(root,'src/studio/collection.ts'), {
      root, configFile: false, envFile: false, logLevel: 'error',
    })
    await save(await packProject(resolve(root, 'md/追光手记-ppt.md'), assets, shell))
    for (const [mode, title] of [['catalog','组件巡览'],['layouts','布局巡览']]) {
      await save(await packDocument(tourSource(mode), title, assets, shell))
    }
    return
  }
  await save(await packProject(source, assets, shell))
}

export async function save(output) {
  const file = resolve(root,'exports',output.title + '.html')
  await mkdir(dirname(file), { recursive:true })
  await writeFile(file,output.html)
  console.log('已导出 ' + output.pages + ' 页 · ' + Object.keys(output.assets).length + ' 项本地媒体 · ' + file)
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
