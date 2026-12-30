/** Typora bindings. Use physical digit and punctuation keys under Shift / Alt.
 * Store one table so the on-screen hints match the command handler. */
export const mac=typeof navigator!=='undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const keys={
  new:['新建文稿','Ctrl+N'],open:['打开文件','Ctrl+O'],quick:['快速打开','Ctrl+P','Cmd+Shift+O'],
  save:['保存','Ctrl+S'],duplicate:['另存为','Ctrl+Shift+S'],close:['关闭文稿','Ctrl+W'],
  reopen:['重新打开','Ctrl+Shift+T'],cycle:['切换文稿','Ctrl+Tab','Cmd+`'],
  find:['查找','Ctrl+F'],next:['下一个','F3','Cmd+G'],previous:['上一个','Shift+F3','Cmd+Shift+G'],
  replace:['替换','Ctrl+H'],undo:['撤销','Ctrl+Z'],redo:['重做','Ctrl+Shift+Z'],
  copyMD:['复制为 Markdown','Ctrl+Shift+C'],
  sidebar:['侧边栏','Ctrl+Shift+L'],outline:['大纲','Ctrl+Shift+1','Cmd+Ctrl+1'],
  articles:['文章列表','Ctrl+Shift+2','Cmd+Ctrl+2'],tree:['文件树','Ctrl+Shift+3','Cmd+Ctrl+3'],
  source:['源码模式','Ctrl+/'],focus:['专注模式','F8'],typewriter:['打字机模式','F9'],
  zoom:['放大文字','Ctrl+Shift+=',''],shrink:['缩小文字','Ctrl+Shift+-',''],resetZoom:['原始字号','Ctrl+Shift+0',''],
  bold:['加粗','Ctrl+B'],italic:['斜体','Ctrl+I'],underline:['下划线','Ctrl+U'],
  code:['行内代码','Ctrl+Shift+`'],strike:['删除线','Alt+Shift+5','Ctrl+Shift+`'],
  link:['超链接','Ctrl+K'],image:['插入图片','Ctrl+Shift+I','Cmd+Ctrl+I'],clear:['清除格式','Ctrl+\\'],
  h1:['一级标题','Ctrl+1'],h2:['二级标题','Ctrl+2'],h3:['三级标题','Ctrl+3'],
  h4:['四级标题','Ctrl+4'],h5:['五级标题','Ctrl+5'],h6:['六级标题','Ctrl+6'],h0:['正文','Ctrl+0'],
  up:['增加标题级别','Ctrl+='],down:['减少标题级别','Ctrl+-'],
  table:['表格','Ctrl+T','Cmd+Alt+T'],fence:['代码块','Ctrl+Shift+K','Cmd+Alt+C'],
  math:['数学公式块','Ctrl+Shift+M','Cmd+Alt+B'],quote:['引用','Ctrl+Shift+Q','Cmd+Alt+Q'],
  ol:['有序列表','Ctrl+Shift+[','Cmd+Alt+O'],ul:['无序列表','Ctrl+Shift+]','Cmd+Alt+U'],
  indent:['缩进','Ctrl+['],outdent:['减少缩进','Ctrl+]'],
  line:['选中本行','Ctrl+L'],word:['选择词语','Ctrl+D'],removeWord:['删除词语','Ctrl+Shift+D'],
} as const
export type Command=keyof typeof keys
export const formatActions = ['bold','italic','underline','code','strike','link','image','clear','h1','h2','h3','h4','h5','h6',
  'h0','up','down','table','fence','math','quote','ol','ul','indent','outdent','line','word','removeWord'] as const
export type Format=typeof formatActions[number]
export const isFormat=(name:Command):name is Format=>(formatActions as readonly string[]).includes(name)
export function label(id:Command){return keys[id][0]}
export function binding(id:Command,apple=mac) {
  const [,key,other]=keys[id]
  return apple ? other??key.replace('Ctrl','Cmd') : key
}
export function hint(id:Command) {
  return binding(id).replace('Cmd+','⌘').replace('Alt+',mac?'⌥':'Alt+').replace('Shift+',mac?'⇧':'Shift+')
}
export function tooltip(id:Command){return label(id)+'  '+hint(id)}
export const commands=Object.keys(keys) as Command[]
const special:Record<string,string>={BracketLeft:'[',BracketRight:']',Backquote:'`',Backslash:'\\',Minus:'-',Equal:'=',Slash:'/'}
export function command(e:KeyboardEvent,apple=mac):Command|undefined {
  if (e.isComposing || e.keyCode===229 || e.defaultPrevented || e.getModifierState?.('AltGraph')) return
  const key=special[e.code]??(/^(Key[A-Z]|Digit[0-9])$/.test(e.code) ? e.code.slice(-1) :
    e.key.length===1 ? e.key.toUpperCase() : e.key)
  if (!e.ctrlKey && !e.metaKey && !e.altKey && key==='Tab') return e.shiftKey?'outdent':'indent'
  const spec=(e.metaKey?'Cmd+':'')+(e.ctrlKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey?'Shift+':'')+key
  if (!apple && spec==='Ctrl+Y') return 'redo'
  if (apple && spec==='Cmd+T') return 'new'
  return commands.find(id=>binding(id,apple)===spec)
}
