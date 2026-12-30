import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../',import.meta.url))
const check = process.argv.includes('--check')
const server = await createServer({
  root, configFile: false, appType: 'custom',
  server: { middlewareMode:true, hmr:false, watch:null, open:false },
  optimizeDeps: { noDiscovery:true, include:[] },
})
const literal = s => '`'+s+'`'
const block = s => ['````markdown',s,'````'].join('\n')
const exampleURL = (isLayout,id) => 'http://localhost:5173/#'+(isLayout?'layout':'studio')+'/'+id
function describe([name,field]) {
  let range = ''
  if (field.type === 'select') range = Object.entries(field.choices).map(([k,label])=>literal(k)+' '+label).join('、')
  if (field.type === 'range') range = field.min+' 至 '+field.max+(field.unit||'')+'，步长 '+(field.step??1)
  if (field.type === 'text') range = field.placeholder || '文本'
  return '| '+literal(name)+' | '+field.label+' | '+(field.initial===''?'留空':literal(field.initial))+' | '+range.replaceAll('|','\\|')+' |'
}
function fields(map) {
  return ['| 参数 | 含义 | 默认值 | 可选值或范围 |','| --- | --- | --- | --- |',...Object.entries(map).map(describe)].join('\n')
}
async function output(file,sections) {
  const name = resolve(root,'docs',file)
  const text = sections.join('\n\n')+'\n'
  if (!check) await writeFile(name,text)
  else if ((await readFile(name,'utf8')).replace(/\r\n?/g,'\n')!==text) {
    throw new Error(file+' 与组件库不一致，请运行 npm run docs')
  }
  console.log((check?'已核对 ':'已生成 ')+file)
}
try {
  const { categories, components } = await server.ssrLoadModule('/src/studio/collection.ts')
  const { layouts, layoutCategories } = await server.ssrLoadModule('/src/studio/layouts.ts')
  const { motionFields, placementFields } = await server.ssrLoadModule('/src/engine/registry.ts')
  const intro = '本文由 '+literal('npm run docs')+' 从注册表生成。启动 '+literal('npm run dev')+' 后，可点击标题在本地组件中心预览。如开发端口有变，请替换链接中的 5173。'
  const bodyNames = { raw:'正文', list:'逐行数据', panels:'用四级标题分组',container:'可嵌套组件' }
  for (const isLayout of [false,true]) {
    const examples = isLayout?layouts:components
    const groupNames = isLayout?layoutCategories:categories
    const group = item => isLayout?item.category:item.group
    const pages = ['# MD2PPT · '+examples.length+(isLayout?' 套组合布局':' 个组件'),intro,
      isLayout?'整段复制即可作为一页。使用 '+literal('---')+' 分页。各个子组件的字段见[组件手册](components.md)。'
        :'每个示例是一页独立的 Markdown。用 '+literal(':::')+' 逐层闭合组件，包含逗号的参数值用双引号包裹。另见[组合布局](layouts.md)。',
      groupNames.map(name=>'['+name+'](#'+name+')').join(' · ')]
    if (!isLayout) pages.push('## 通用参数',
      '所有组件均可设置入场方式。'+literal('trigger: step')+' 会等待一次推进，随后播放该组件内部的步骤。标签和折叠等面板里的步骤由面板自身控制。',
      '查看[《追光手记》源码](../md/追光手记-ppt.md)，或[直接放映](http://localhost:5173/#showcase/1)。第 3 页用 '+literal('sync')+' 让散点和表格按标签联动，第 4 页用 '+literal('advance: step')+' 逐点讲解里程，第 9 页用 '+literal('notes')+' 配合高亮代码。',
      fields(motionFields),
      '以下两项设置子组件在网格中的位置。', fields(placementFields))
    for(const name of groupNames) {
      pages.push('## '+name)
      for(const item of examples.filter(item=>group(item)===name)) {
        pages.push('### ['+item.title+']('+exampleURL(isLayout,item.name)+') · '+literal((isLayout?'':':::')+item.name),
          item.description)
        if (!isLayout) {
          pages.push('内容格式为'+bodyNames[item.body]+'。')
          if(Object.keys(item.fields).length) pages.push(fields(item.fields))
        }
        pages.push(block(item.example))
      }
    }
    await output(isLayout?'layouts.md':'components.md',pages)
  }
} finally { await server.close() }
