import type { Options, Slide } from './model'

export const opening = /^\s*:::\s*([a-zA-Z][\w-]*)\s*(.*)$/
export const closing = /^\s*:::\s*$/
export const heading = /^(#{1,6})[ \t]+(.*)$/

/** An opening fence can only be closed by the same character, at least as long. */
export function codeFence(line: string, current = '') {
  const match = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
  if (!match) return current
  const [, run, tail] = match
  if (!current) return run[0] === '`' && tail.includes('`') ? '' : run
  return run[0] === current[0] && run.length >= current.length && !tail.trim() ? '' : current
}

export function parseOptions(text: string, issue: (reason: string) => void = () => {}) {
  const attrs: Options = Object.create(null)
  let rest = text.trim()
  if (!rest) return attrs
  if (!rest.startsWith('{') || !rest.endsWith('}')) {
    issue('组件参数应放在 { } 中')
    return attrs
  }
  rest = rest.slice(1, -1).trim()
  while (rest) {
    const key = /^([a-zA-Z][\w-]*)\s*[:：]\s*/.exec(rest)
    if (!key) { issue('参数应写为「名称: 值」，多个参数用逗号分隔'); break }
    rest = rest.slice(key[0].length)
    let value = ''
    const quote = rest[0]
    if (quote === '"' || quote === "'") {
      let at = 1
      for (; at < rest.length && rest[at] !== quote; at++) {
        if (rest[at] === '\\' && (rest[at + 1] === quote || rest[at + 1] === '\\')) at++
        value += rest[at]
      }
      if (at === rest.length) { issue('参数值缺少结束引号'); break }
      rest = rest.slice(at + 1).trim()
    } else {
      const at = rest.search(/[,，]/)
      value = (at < 0 ? rest : rest.slice(0, at)).trim()
      rest = at < 0 ? '' : rest.slice(at)
    }
    if (Object.hasOwn(attrs, key[1])) issue('重复的参数 ' + key[1])
    attrs[key[1]] = value
    if (rest && !/^[,，]/.test(rest)) { issue('相邻参数之间需要逗号'); break }
    rest = rest.slice(1).trim()
  }
  return attrs
}

export function readTitle(text: string, issue?: (reason: string) => void) {
  const options: Options = Object.create(null)
  let title = text.trim()
  // Both {layout: grid, anim: fade-up} and consecutive {...} {...} are legal.
  const suffix = /\s*\{\s*[a-zA-Z][\w-]*\s*[:：](?:[^{}"']|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')*\}\s*$/
  for (let match; (match = suffix.exec(title)); ) {
    const part = parseOptions(match[0], issue)
    for (const key of Object.keys(part)) if (!Object.hasOwn(options, key)) options[key] = part[key]
    title = title.slice(0, match.index).trimEnd()
  }
  return { title, options }
}

function formatOptions(attrs: Options) {
  const values = Object.entries(attrs).map(([key, value]) => {
    const safe = value.replace(/[\r\n]+/g, ' ')
    const quoted = !safe || /[,，{}'"\\]|^\s|\s$/.test(safe)
    return key + ': ' + (quoted ? JSON.stringify(safe) : safe)
  })
  return values.length ? ' {' + values.join(', ') + '}' : ''
}

export function formatHeader(name: string, attrs: Options) {
  return ':::' + name + formatOptions(attrs)
}

export function updatePageHeader(md: string, line: number, key: string, value: string, nextPage?: Slide) {
  const lines = md.split('\n')
  const h = lines[line - 1]?.match(heading)
  if (!h) return md
  const { title, options } = readTitle(h[2])
  const clean = value.replace(/[\r\n]+/g, ' ').trim()
  const next = key === 'title' ? clean : title
  if (!next && key === 'title') return md
  // Assigning a layout groups deeper headings. Retain a pre-existing implicit
  // page boundary when the author changes the layout through the inspector.
  if (key==='layout' && clean && !options.layout && nextPage && nextPage.level > h[1].length && !nextPage.options.layout) {
    const previous = lines.slice(line - 1,nextPage.line-1).join('\n').trimEnd()
    if (!/(?:^|\n)\s*---+$/.test(previous)) lines.splice(nextPage.line-1,0,'---','')
  }
  if (key !== 'title') {
    if (clean) options[key] = clean
    else delete options[key]
  }
  lines[line - 1] = h[1] + (next ? ' ' + next : '') + formatOptions(options)
  return lines.join('\n')
}

export function updateHeader(md: string, line: number, attrs: Options) {
  const lines = md.split('\n')
  const match = lines[line - 1]?.match(opening)
  if (!match) return md
  const indent = lines[line - 1].match(/^\s*/)?.[0] || ''
  lines[line - 1] = indent + formatHeader(match[1], attrs)
  return lines.join('\n')
}
