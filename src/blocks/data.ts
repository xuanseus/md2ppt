import { bodyOf, itemsOf, splitLabel, type BlockNode } from '../engine/model'

export const parts = (item: string) => item.split(/\s*\|\s*/).map(part => part.trim())

/** A partial row is normal while typing. Only complete rows belong to the timeline. */
export function triples(node: BlockNode) {
  return itemsOf(node).map(parts).filter(([first,second,third])=>first && second && third)
    .map(([a,b,...rest])=>[a,b,rest.join(' | ')])
}
export const reviewsOf = (node: BlockNode) => triples(node).filter(([,stars]) => +stars >= 0 && +stars <= 5)

export function mediaItems(node: BlockNode) {
  return itemsOf(node).flatMap(row => {
    const m = row.match(/^!\[([^\]]*)\]\((.+)\)(?:\s*\|\s*(.+))?$/)
    return m ? [{ src: m[2].trim(), alt: m[1], caption: m[3] || m[1] }] : []
  })
}

export function hotPoints(node: BlockNode) {
  return itemsOf(node).flatMap(row => {
    const [coords, title, detail] = parts(row)
    const [x, y] = coords.split(/[,，]/).map(Number)
    return title && [x,y].every(n => n >= 0 && n <= 100) ? [{ x, y, title, detail }] : []
  })
}

export function tableOf(node: BlockNode) {
  const rows = bodyOf(node).split('\n').filter(row => row.includes('|'))
    .map(row => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(s => s.trim().replace(/\\\|/g, '|')))
  const header = rows.shift() ?? []
  const align = rows[0]?.every(s => /^:?-+:?$/.test(s)) ? rows.shift()! : []
  return {
    header, align: align.map(s => s.endsWith(':') ? s.startsWith(':') ? 'center' : 'right' : 'left'),
    rows: rows.map((row, id) => ({ id, cells: header.map((_,i) => row[i] ?? '') })),
  }
}

export function pointsOf(node: BlockNode) {
  return itemsOf(node).flatMap(item => {
    const [label, raw] = splitLabel(item)
    const value = Number(raw)
    return raw && Number.isFinite(value) ? [{ label, value }] : []
  })
}

export function questionOf(node: BlockNode) {
  const lines = bodyOf(node).split('\n').map(v => v.trim()).filter(Boolean)
  const choices: string[] = [], intro: string[] = [], note: string[] = []
  for (const line of lines) {
    if (/^[-+*]\s+/.test(line)) choices.push(line.replace(/^[-+*]\s+(?:[A-Z][.、)]\s*)?/, ''))
    else if (line.startsWith('>')) note.push(line.slice(1).trim())
    else intro.push(line)
  }
  return {
    choices, question: node.props.question || intro.join(' '), note: note.join(' '),
    correct: node.props.answer.trim().toUpperCase().charCodeAt(0) - 65,
  }
}

export function codeOf(node: BlockNode) {
  const raw = bodyOf(node)
  const fence = raw.match(/^(`{3,}|~{3,})[ \t]*([^\s`~]*)[^\n]*\n([\s\S]*?)\n\s*\1\s*$/)
  return { lang: fence?.[2] || node.props.lang || 'text', code: fence?.[3] ?? raw }
}

export function focusGroups(node: BlockNode) {
  const size = codeOf(node).code.split('\n').length
  const groups = node.props.lines.split(/[|;]/).map(group => {
    const selected = new Set<number>()
    for (const range of group.split(',')) {
      const match = range.trim().match(/^(\d+)(?:-(\d+))?$/)
      if (!match) continue
      const start = Math.max(1, +match[1])
      const end = Math.min(size, Number(match[2] || start))
      for (let line = start; line <= end; line++) selected.add(line)
    }
    return selected
  })
  return groups.filter(group => group.size)
}

export function transcript(node: BlockNode) {
  const groups: { command: string; output: string[] }[] = []
  for (const line of codeOf(node).code.split('\n')) {
    if (/^\$\s+/.test(line) || !groups.length) groups.push({ command: line.replace(/^\$\s+/, ''), output: [] })
    else groups[groups.length - 1].output.push(line)
  }
  return groups
}
