import { categories, components, allExamples } from '../studio/collection'
import { layouts, layoutCategories } from '../studio/layouts'
import { compile } from '../engine/compile'
import { walkNodes } from '../engine/model'
import { library } from '../blocks/catalog'
import { motionNames } from '../engine/registry'

export function inspectExample(name:string) {
  const item = allExamples.find(i=>i.name===name)
  if (!item) throw new Error('找不到「'+name+'」，用 catalog 查看当前可选名称。')
  const deck = compile(item.example,library)
  const blocks = new Set<string>()
  for (const page of deck.pages) walkNodes(page.nodes,n=>blocks.add(n.name))
  return { item, blocks:[...blocks], cues:deck.pages.reduce((n,p)=>n+p.cues,0) }
}

export function catalog() {
  const info = [components.length+' 个组件 · * 表示支持分步讲解，具体取决于内容和参数']
  for (const g of categories) info.push(g+'  '+components.filter(c=>c.group===g)
    .map(c=>c.name+(c.countCues?'*':'')+' '+c.title).join(' / '))
  info.push('\n'+layouts.length+' 套组合布局 · 请用 examples 读取完整结构，不能将示例名当作 layout 参数')
  for (const group of layoutCategories) {
    info.push('【'+group+'】')
    for (const item of layouts.filter(l=>l.category===group)) {
      info.push(item.name+' '+item.title+'  '+inspectExample(item.name).blocks.join(' + '))
    }
  }
  info.push('\n入场效果  '+Object.keys(motionNames).join(' / '))
  return info.join('\n')
}

export function examples(names:string[]) {
  if (!names.length) throw new Error('请提供组件或布局名，例如 examples api-flow steps')
  const fields = new Set<string>()
  const parts = names.map(name=>{
    const {item,blocks,cues}=inspectExample(name)
    for (const id of blocks) fields.add(id)
    return [item.title+' · '+item.name+' · '+cues+' 次页内推进',item.description,item.example].join('\n')
  })
  parts.push('替换示例中的数据、图片和链接。下列组件参数来自当前注册表。')
  for (const name of fields) {
    const item=library.get(name)!
    const list=Object.entries(item.fields).map(([key,field])=>{
      const value=field.type==='select'?Object.keys(field.choices).join('|'):field.type==='range'?field.min+'…'+field.max:field.placeholder
      return key+' '+field.label+(value?'('+value+')':'')
    })
    parts.push(name+' · '+list.join(' / '))
  }
  return parts.join('\n\n')
}
