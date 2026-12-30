import { library } from '../blocks/catalog'
import { codeOf, questionOf } from '../blocks/data'
import { rowsOf } from '../blocks/helpers'
import { compile } from '../engine/compile'
import { motionNames } from '../engine/registry'
import { findLayout } from '../studio/layouts'
import { isDemoTrack, walkNodes, type BlockNode } from '../engine/model'
import { collectMedia } from './package'

function checkFocus(node: BlockNode, warn: (reason: string) => void) {
  const { lines, notes } = node.props
  const total = codeOf(node).code.split('\n').length
  const groups = lines.split(/[|;]/)
  if (lines && groups.some(group => group.split(',').some(token => {
    const span = token.trim().match(/^(\d+)(?:-(\d+))?$/)
    if (!span) return true
    const from = Number(span[1]), to = Number(span[2] ?? span[1])
    return from < 1 || from > to || to > total
  }))) warn('code-focus 高亮范围无效，代码共 ' + total + ' 行')
  if (notes && notes.split('|').length !== groups.length)
    warn('code-focus 的 notes 数量和高亮组数不一致')
}

/** Read-only rehearsal for authored decks. Do not reject an isolated studio
 * snippet just because its links point outside the current preview. */
export function checkDeck(markdown: string, document: Document) {
  const deck = compile(markdown, library)
  const pages = deck.pages.length
  const issues = [...deck.issues]
  const names = new Set<string>()
  let cues = 0
  if (!pages) issues.push({ line:1, message:'文稿中没有可放映的页面' })
  function link(target: string, line: number, label: string) {
    const n = Number(target)
    if (!Number.isInteger(n) || n < 1 || n > pages)
      issues.push({ line, message:label + '指向第 ' + target + ' 页，文稿共 ' + pages + ' 页' })
  }
  for (const page of deck.pages) {
    cues += page.cues
    const {layout,anim,transition}=page.options
    if (layout && findLayout(layout))
      issues.push({line:page.line,message:'「'+layout+'」是组合布局示例名，请插入完整示例结构，不能直接填为 layout'})
    if (anim && !Object.hasOwn(motionNames,anim))
      issues.push({line:page.line,message:'未知的页面入场效果「'+anim+'」'})
    if (transition && !['auto','glide','cut','depth','dissolve'].includes(transition))
      issues.push({line:page.line,message:'未知的页面转场「'+transition+'」'})
    if (page.options.home) link(page.options.home, page.line, '返回按钮')
    const tracks = new Map<string, number>()
    const demos: BlockNode[] = []
    walkNodes(page.nodes, node => {
      const { name, line, props } = node
      const warn = (message: string) => issues.push({ line, message })
      names.add(name)
      if (!library.get(name)) return
      if (name === 'hero' && props.action) link(props.page, line, '封面按钮')
      if (name === 'agenda') {
        for (const [target, title] of rowsOf(node)) link(target, line, '目录项「' + (title ?? target) + '」')
      }
      if (name === 'quiz' || name === 'multi-quiz') {
        const { choices } = questionOf(node)
        const answer = props.answer.trim().toUpperCase()
        const answers = answer.match(/[A-Z]/g) ?? []
        if (!answers.length || (name === 'quiz' && !/^[A-Z]$/.test(answer)) ||
            answers.some(letter => letter.charCodeAt(0) - 65 >= choices.length))
          warn('请核对 ' + name + ' 的答案字母和选项数量')
      }
      if (name === 'code-focus') checkFocus(node, warn)
      if (isDemoTrack(node)) tracks.set(props.sync, (tracks.get(props.sync) ?? 0) + 1)
      if (name === 'browser' && props.mode === 'greeting' && props.sync) demos.push(node)
    })
    for (const { start, line, props } of demos) {
      if (start < 0 || tracks.get(props.sync) !== 1)
        issues.push({ line, message:'双语网页需在面板外关联同页唯一的多步 steps 或 code-focus，联动组为 ' + props.sync })
    }
  }
  const paths = collectMedia(deck, document, issue => issues.push(issue))
  issues.sort((a,b) => a.line - b.line)
  return { pages, cues, components:names.size, paths, issues }
}
