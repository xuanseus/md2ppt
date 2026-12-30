import { Marked } from 'marked'
import { library } from '../blocks/catalog'
import { mediaItems } from '../blocks/data'
import { rowsOf } from '../blocks/helpers'
import { compile } from '../engine/compile'
import { type Deck, type DocNode, type Issue } from '../engine/model'
import { assetPath, mediaType, samples } from './media'

export interface Presentation {
  title: string
  markdown: string
  theme: string
  scene: string
  assets: Record<string, string>
}

const parser = new Marked({ breaks: true, gfm: true })
// These views interpret their source as literal data, never as rendered HTML.
const literalBodies = new Set(['terminal','typewriter','code-focus','code-tabs','diff','logs','json-viewer'])

/** Use the same component tree as the player. An inert template lets HTML
 * entities, Markdown references, posters and nested <source> tags work without
 * executing the markup or requesting any URLs. Never scan code fences as HTML. */
export function collectMedia(deck: Deck, doc: Document, report?: (issue: Issue) => void) {
  const paths = new Set<string>()
  const template = doc.createElement('template')
  let line = 1
  function add(raw?: string | null) {
    const value = raw?.trim()
    if (!value || samples.includes(value) || /^data:(?:image|audio|video)\//i.test(value)) return
    const path = assetPath(value)
    if (!path) {
      const message = '无法离线打包媒体「' + value.slice(0,100) + '」。请将文件放进资源目录，使用 ./assets/文件名 引用。'
      if (report) return report({ line, message })
      throw new Error(message)
    }
    paths.add(path)
  }
  function markdown(text: string, inline = false) {
    if (!/[!<]/.test(text)) return
    template.innerHTML = inline ? parser.parseInline(text, { async: false }) : parser.parse(text, { async: false })
    for (const node of template.content.querySelectorAll('img, video, audio, source')) {
      add(node.getAttribute('src'))
      if (node.localName === 'video') add(node.getAttribute('poster'))
    }
  }
  function visit(nodes: DocNode[]) {
    for (const n of nodes) {
      line = n.line
      if (n.kind === 'markdown') { markdown(n.text); continue }
      if (literalBodies.has(n.name)) continue
      const { image, avatar, before, after } = n.props
      add(image)
      if (n.name === 'hero' && n.props.variant === 'product') markdown(n.props.title, true)
      if (n.name === 'reveal') markdown(n.props.question, true)
      if (n.name === 'profile') add(avatar)
      if (n.name === 'image-compare') { add(before); add(after) }
      if (n.name === 'story') for (const row of rowsOf(n)) add(row[0])
      if (n.name === 'team') for (const row of rowsOf(n)) add(row[3])
      if (n.name === 'gallery') for (const item of mediaItems(n)) add(item.src)
      for (const panel of n.panels) visit(panel.children)
      if (n.name !== 'gallery' && n.name !== 'request') visit(n.children)
    }
  }
  for (const page of deck.pages) {
    line = page.line
    markdown(page.title, true)
    visit(page.nodes)
  }
  return [...paths]
}

export function planExport(markdown: string, doc: Document) {
  const deck = compile(markdown, library)
  if (!deck.pages.length) throw new Error('文稿中没有可导出的页面。')
  if (deck.issues.length) {
    const issue = deck.issues[0]
    throw new Error('请先修正文稿第 ' + issue.line + ' 行，' + issue.message)
  }
  return { pages: deck.pages.length, paths: collectMedia(deck, doc) }
}

export async function packMedia(paths: string[], load: (path: string) => Promise<string>) {
  const assets: Record<string,string> = Object.create(null)
  for (const path of paths) {
    const raw = await load(path)
    if (!raw || !mediaType(path)) throw new Error('请检查媒体文件 ./assets/' + path)
    assets[path] = 'data:' + mediaType(path) + ';base64,' + raw
  }
  return assets
}

export const payloadMarker = '<!--md2ppt-presentation-->'
export function renderPresentation(shell: string, data: Presentation) {
  if (!shell.includes(payloadMarker)) throw new Error('无法载入放映器，请刷新页面后重试。')
  // HTML parsing happens before JSON parsing. A closing script tag in an
  // example or a file name must not break out of the inert data block.
  const json = JSON.stringify(data).replaceAll('<','\\u003c')
  const title = data.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  return shell.replace('<title>MD2PPT</title>', () => '<title>' + title + '</title>')
    .replace(payloadMarker, () => '<script type="application/json" id="md2ppt-data">' + json + '</script>')
}
