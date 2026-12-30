import { library } from '../blocks/catalog'
import { compile } from '../engine/compile'
import { walkNodes, type BlockNode, type Options, type Slide } from '../engine/model'
import { heading, opening, readTitle } from '../engine/syntax'
import { motionNames } from '../engine/registry'

type Motion = keyof typeof motionNames
const presets: [Motion, string[]][] = [
  ['stagger-focus', ['hero','chapter','profile','outline','spotlight']],
  ['stagger-up', ['grid','bento','bullets','checklist','agenda','quiz','multi-quiz','team','kanban','pricing']],
  ['stagger-right', ['steps','timeline','flow','compare','funnel','swot','pyramid','mindmap']],
  ['stagger-wipe', ['table','accordion','changelog','gantt','target','schema']],
  ['lens', ['browser','phone','photo','gallery','panorama','magnifier','hotspot','story','image-compare']],
  ['wipe', ['code-focus','diff','sequence','code-tabs','progress','waterfall','chart','slope']],
  ['curtain', ['terminal','logs','json-viewer','file-tree']],
  ['scale', ['donut','radar','gauge','treemap','scatter','heatmap','function-plot','metric']],
  ['glide', ['tabs','request','split','stack','reorder','matching']],
  ['fade', ['typewriter','quote','reveal','flashcards','countdown','whiteboard','qrcode']],
  ['sweep-up', ['callout','cta','credits']],
]
const entrances = new Map(presets.flatMap(([motion,names]) => names.map(name => [name,motion] as const)))
const timed = (attrs:Options) => ['anim','duration','delay','ease','stagger'].some(k => Object.hasOwn(attrs,k))
const isBlock = (n: Slide['nodes'][number]): n is BlockNode => n.kind === 'component'

function advise(page: Slide) {
  const prominent = /^(cover|section|quote)/.test(page.options.layout || '') || (page.level === 1 && !page.options.layout)
  const blocks = page.nodes.filter(isBlock)
  const still = page.options.anim === 'none'
  const hero = prominent || blocks.some(n=>n.name==='hero' || n.name==='chapter')
  const demo = blocks.some(n=>['code-focus','sequence','terminal','request','diff','file-tree'].includes(n.name))
  const transitions = still ? 'cut' : hero ? 'dissolve' : demo ? 'depth' : page.cues ? 'glide' : 'dissolve'
  return { blocks, still, hero, transitions }
}

// Append only missing fields. Round-tripping text through an editor formatter
// would also rewrite quoted values, spacing, aliases and repeated title groups.
function append(line:string, overrides:Options, attrs:Options, title=false) {
  const extra = Object.entries(overrides).filter(([key])=>!Object.hasOwn(attrs,key)).map(([k,v])=>k+': '+v)
  if (!extra.length) return line
  const raw = line.trimEnd()
  const match = title ? raw.match(heading) : raw.match(opening)
  const withGroup = !!match && (title ? Object.keys(readTitle(match[2]).options).length>0 : !!match[2].trim())
  return (withGroup ? raw.slice(0,-1).trimEnd() + (/\{\s*\}$/.test(raw) ? '' : ', ') : raw+' {') +
    extra.join(', ') + '}' + line.slice(raw.length)
}

// These cues are optional. Keep a single track, never change a manually chosen
// initial tab, and leave tables, exploratory dashboards and hidden panels alone.
function shortTrack(block: BlockNode) {
  if (!['tabs','code-tabs','chart','donut','radar'].includes(block.name) ||
      block.attrs.advance || Number(block.props.active || 1)!==1 || block.attrs.anim==='none') return false
  const cues = library.get(block.name)?.countCues?.({...block,props:{...block.props,advance:'step'}}) ?? 0
  return cues > 0 && cues <= 4
}

export function autoMotion(markdown:string) {
  const deck = compile(markdown,library)
  if (deck.issues.length) throw new Error('第 '+deck.issues[0].line+' 行 · '+deck.issues[0].message)
  const bom = markdown.startsWith('\uFEFF') ? '\uFEFF' : ''
  const lines = markdown.slice(bom.length).split(/(\r\n|\r|\n)/)
  const put = (line:number,opts:Options,attrs:Options,title=false) => {
    const i = 2*(line-1)
    lines[i] = append(lines[i],opts,attrs,title)
  }
  for (const page of deck.pages) {
    const {blocks,still,hero,transitions} = advise(page)
    if (still) continue
    if (page.level) {
      const header:Options = { transition:transitions }
      if (!blocks.length && !timed(page.options)) header.anim = hero ? 'fade-up' : 'fade'
      put(page.line,header,page.options,true)
    }
    const candidates:BlockNode[] = []
    walkNodes(page.nodes,n=>{ if(n.start >= 0 && shortTrack(n)) candidates.push(n) })
    const track = page.cues===0 && candidates.length===1 ? candidates[0] : undefined
    const end = blocks.at(-1)
    const conclude = end?.name==='callout' && blocks.length>1 && !end.attrs.trigger &&
      !blocks.some(n=>['quiz','multi-quiz','poll','matching','fill'].includes(n.name)) && page.cues<5
    let offset = 0
    walkNodes(page.nodes,block=>{
      if (block.start < 0) return
      const fill:Options = {}
      if (block===track) fill.advance='step'
      if (block===end && conclude && block.attrs.anim!=='none') fill.trigger='step'
      const top = blocks.includes(block)
      const waiting = fill.trigger==='step' || block.props.trigger==='step'
      if ((top || waiting) && !timed(block.attrs) && !timed(page.options)) {
        const anim = entrances.get(block.name) ?? 'fade-up'
        fill.anim=anim
        fill.duration=hero?'720':anim==='fade'?'360':'500'
        if (anim.startsWith('stagger-')) fill.stagger=hero?'100':'75'
        if (offset && !waiting) fill.delay=String(Math.min(offset*100,300))
      }
      if (top) offset++
      if (Object.keys(fill).length) put(block.line,fill,block.attrs)
    })
  }
  return bom + lines.join('')
}
