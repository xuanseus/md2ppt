import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { buildPlayer, packProject } from './scripts/player.mjs'
import { mediaType } from './src/export/media'
import { libraryPlugin } from './scripts/library'

/** Build the player once. In dev rebuild on the next export after code changes.
 * The packaged editor carries the compressed runtime for offline exports. */
function offlinePlugin(mdFile: string, assetsDir: string): Plugin {
  const id = '\0virtual:offline'
  let shell: Promise<string> | undefined
  let project: Awaited<ReturnType<typeof packProject>> | undefined
  let building = false
  const player = () => shell ??= buildPlayer().catch(error => { shell = undefined; throw error })
  return {
    name: 'md2ppt-offline',
    enforce: 'post',
    configResolved(config) {
      building = config.command === 'build'
    },
    resolveId(source) { if (source === 'virtual:offline') return id },
    async load(source) {
      if (source !== id) return
      if (!building) return 'export const shellGzip = ""; export const bakedAssets = {}'
      const html = await player()
      project = await packProject(mdFile, assetsDir, html)
      const encoded = gzipSync(html).toString('base64')
      return `export const shellGzip = "${encoded}"; export const bakedAssets = ${JSON.stringify(project.assets)}`
    },
    configureServer(server) {
      server.watcher.on('all', (_, file) => {
        file = path.resolve(file)
        if (file.startsWith(path.join(root,'src') + path.sep) ||
            file === path.join(root,'index.html') || file === path.join(root,'public','favicon.png')) {
          shell = undefined
        }
      })
      server.middlewares.use('/__md2ppt/player', async (_req,res,next) => {
        try {
          res.setHeader('Content-Type','text/plain;charset=utf-8')
          res.setHeader('Cache-Control','no-store')
          res.end(await player())
        } catch (err) { next(err) }
      })
    },
    generateBundle: {
      order: 'post',
      handler(_,bundle) {
        if (!project || !bundle['index.html']) return
        const studio = bundle['index.html']
        if (studio.type !== 'asset') return
        this.emitFile({ type: 'asset', fileName: 'studio.html', source: studio.source })
        studio.source = project.html
      },
    },
  }
}

const root = import.meta.dirname

/** Live source, local assets, and the same baked-in document for file://. */
function documentPlugin(mdFile: string, assetsDir: string): Plugin {
  const id = '\0virtual:slides'
  const name = path.basename(mdFile)
  let outDir = ''
  return {
    name: 'md2ppt-document',
    resolveId(source) { if (source === 'virtual:slides') return id },
    load(source) {
      if (source !== id) return
      const raw = fs.readFileSync(mdFile, 'utf8')
      return `export const fileName = ${JSON.stringify(name)}; export default ${JSON.stringify(raw)}`
    },
    configureServer(server) {
      server.watcher.add(mdFile)
      server.middlewares.use('/assets', (req, res, next) => {
        let raw: string
        try { raw = decodeURIComponent((req.url ?? '').split('?')[0]) }
        catch { res.statusCode = 400; res.end(); return }
        const file = path.resolve(assetsDir, '.' + raw)
        const rel = path.relative(assetsDir, file)
        if (!rel || rel.startsWith('..') || path.isAbsolute(rel) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
          next()
          return
        }
        const real = path.relative(fs.realpathSync(assetsDir), fs.realpathSync(file))
        if (real.startsWith('..') || path.isAbsolute(real)) { res.statusCode = 403; res.end(); return }
        res.setHeader('Content-Type', mediaType(file) || 'application/octet-stream')
        fs.createReadStream(file).on('error', next).pipe(res)
      })
    },
    async handleHotUpdate(ctx) {
      if (path.resolve(ctx.file) !== mdFile) return
      const mod = ctx.server.moduleGraph.getModuleById(id)
      if (mod) ctx.server.moduleGraph.invalidateModule(mod)
      ctx.server.ws.send({ type: 'custom', event: 'md2ppt:document', data: await ctx.read() })
      return []
    },
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    writeBundle() {
      // Never move index.html away from the document root. Relative asset links
      // must work identically in Vite preview, the standalone server and file://.
      if (fs.existsSync(assetsDir)) fs.cpSync(assetsDir, path.join(outDir, 'assets'), { recursive: true })
      fs.copyFileSync(mdFile, path.join(outDir, name))
      const script = process.platform === 'win32' ? 'start.bat' : process.platform === 'darwin' ? 'start.command' : 'start.sh'
      const destination = path.join(outDir, script)
      const source = fs.readFileSync(path.join(root, 'scripts', script), 'utf8')
      fs.writeFileSync(destination, source.replace(/\r?\n/g, process.platform === 'win32' ? '\r\n' : '\n'))
      if (process.platform !== 'win32') fs.chmodSync(destination, 0o755)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, 'VITE_')
  const md = path.resolve(root, env.VITE_MD_FILE_PATH || 'md/components-ppt.md')
  const assets = path.resolve(root, env.VITE_ASSETS_PATH || 'md/assets')
  return {
    base: './',
    publicDir: false,
    plugins: [vue(), documentPlugin(md, assets), libraryPlugin(path.join(root,'md'),md), viteSingleFile(), offlinePlugin(md,assets)],
    server: { open: true },
    build: { outDir: 'dist', assetsInlineLimit: 1_000_000 },
  }
})
