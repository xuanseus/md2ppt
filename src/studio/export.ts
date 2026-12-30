import { packMedia, planExport, renderPresentation } from '../export/package'
import { downloadBlob } from '../engine/download'
import { installMedia } from '../export/media'

let shellGzip = ''
let bakedAssets: Record<string,string> = {}
export function configureExport(shell: string, assets: Record<string,string>) {
  shellGzip = shell
  bakedAssets = assets
  if (location.protocol === 'file:') installMedia(assets)
}

async function playerShell() {
  if (shellGzip) {
    const bytes = Uint8Array.from(atob(shellGzip), c => c.charCodeAt(0))
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return new Response(stream).text()
  }
  const response = await fetch('./__md2ppt/player', { cache: 'no-store' })
  if (!response.ok) throw new Error('放映器生成失败，请检查开发服务器。')
  return response.text()
}

async function base64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.readAsDataURL(blob)
  })
}

async function readMedia(path: string) {
  if (location.protocol === 'file:') {
    if (Object.hasOwn(bakedAssets, path)) return bakedAssets[path].split(',')[1]
    throw new Error('未内嵌 ./assets/' + path + '，请用启动脚本打开项目后导出。')
  }
  const response = await fetch('./assets/' + path.split('/').map(encodeURIComponent).join('/'), {
    cache: 'no-store', redirect: 'error', mode: 'same-origin',
  })
  if (!response.ok || response.headers.get('content-type')?.includes('text/html'))
    throw new Error('无法读取 ./assets/' + path + '，请检查文件位置。')
  return base64(await response.blob())
}

export async function exportSlides(name: string, markdown: string, theme: string, scene: string) {
  const title = name.replace(/\.md$/i,'').replace(/-ppt$/i,'') || '演示文稿'
  const { pages, paths } = planExport(markdown,document)
  const [shell, assets] = await Promise.all([playerShell(), packMedia(paths,readMedia)])
  const html = renderPresentation(shell,{ title, markdown, theme, scene, assets })
  const filename = title.replace(/[\\/:*?"<>|]/g,'-')+'.html'
  downloadBlob(filename,new Blob([html],{ type:'text/html;charset=utf-8' }))
  return { filename, pages, media: paths.length }
}
