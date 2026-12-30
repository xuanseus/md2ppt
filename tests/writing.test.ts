import { describe, it, expect } from 'vitest'
import { binding, command, commands } from '../src/library/keys'
import { format } from '../src/library/format'
import { forSlides, headings, linksOf, readingHtml, resolveNote, searchNotes, slideSyntax } from '../src/library/links'
import { directoryItems } from '../src/library/nav'

const range=(text:string,start=0,end=text.length)=>({text,start,end})
const key=(code:string,opts:KeyboardEventInit)=>new KeyboardEvent('keydown',{code,key:code,...opts})
const titles=['讲义/作业.md','讲义/思考.md','课题/作业.md','资料/引用.md','课题/作业-ppt.md']
const notes=titles.map((path,i)=>({path,updated:i,text:i===0?'相关内容。':''}))
describe('Typora-style writing commands',()=>{
  it('keeps visible hints distinct on each platform, supports punctuation and respects IME',()=>{
    for(const mac of [true,false]) {
      const names=commands.map(k=>binding(k,mac)).filter(Boolean)
      expect(new Set(names).size).toBe(names.length)
    }
    expect(command(key('KeyB',{ctrlKey:true}),false)).toBe('bold')
    expect(command(key('KeyI',{ctrlKey:true,metaKey:true}),true)).toBe('image')
    expect(command(key('KeyO',{shiftKey:true,metaKey:true}),true)).toBe('quick')
    expect(command(key('Digit5',{altKey:true,shiftKey:true,key:'%'}),false)).toBe('strike')
    expect(command(key('BracketLeft',{shiftKey:true,ctrlKey:true,key:'{'}),false)).toBe('ol')
    expect(command(key('KeyB',{ctrlKey:true,isComposing:true}),false)).toBeUndefined()
    expect(command(key('KeyF',{ctrlKey:true,altKey:true}),false)).toBeUndefined()
    expect(command(key('Digit2',{ctrlKey:true}),false)).toBe('h2')
    expect(command(key('Backquote',{ctrlKey:true,shiftKey:true}),false)).toBe('code')
  })
  it('toggles formatting, restores selections and positions the caret in placeholders',()=>{
    const input=range('演示重点。',2,4)
    for(const style of ['bold','italic','underline','strike','code'] as const) {
      const out=format(style,input)
      expect(out.text.slice(out.start,out.end)).toBe('重点')
      expect(format(style,out)).toEqual(input)
    }
    expect(format('image',range('课件')).text).toBe('![课件](./assets/)')
    const url=format('link',range('https://example.com/'))
    expect(url.text.slice(url.start,url.end)).toBe('链接文字')
    expect(format('clear',range('**测试**和<u>笔记</u>')).text).toBe('测试和笔记')
    expect(format('fence',range('```md\n示例\n```')).text).toContain('~~~~\n```md')
    expect(format('word',range('Hi world',4,4))).toEqual(range('Hi world',3,8))
  })
  it('changes just the selected lines and supports undo by repeating a block action',()=>{
    const input=range('一\n二\n三',0,4)
    expect(format('ol',input).text).toBe('1. 一\n2. 二\n三')
    expect(format('ul',format('ol',input)).text).toBe('- 一\n- 二\n三')
    expect(format('quote',format('quote',input)).text).toBe(input.text)
    expect(format('h3',range('课前',0,0))).toEqual(range('### 课前',4,4))
    expect(format('down',range('### 课前')).text).toBe('## 课前')
    expect(format('h0',range('### 课前')).text).toBe('课前')
    expect(format('outdent',format('indent',input)).text).toBe(input.text)
  })
})

describe('note navigation and rendering',()=>{
  it('distinguishes source code from slide content, backlinks and headings',()=>{
    const raw='# 讲义\n\n前往 [[作业|课堂任务]]，或 `[[示例]]`。\n\n~~~md\n# 演示\n:::steps\n[[隐藏]]\n~~~'
    expect(slideSyntax(raw)).toBe(false)
    expect(slideSyntax(raw+'\n:::steps\n:::')).toBe(true)
    expect(slideSyntax('# 标题 {layout: cover}')).toBe(true)
    expect(linksOf(raw)).toEqual(['作业'])
    expect(headings(raw)).toEqual([{title:'讲义',line:1,depth:1}])
    expect(forSlides(raw)).toBe(raw.replace('[[作业|课堂任务]]','课堂任务'))
    const html=readingHtml(raw,titles[1],notes)
    expect(html).toContain('data-note="讲义/作业.md"')
    expect(html).toContain('<code>[[示例]]</code>')
    expect(readingHtml('<script>top.secret()<\/script><u>划线</u>',titles[1],notes)).not.toContain('secret')
  })
  it('resolves relative links first, refuses ambiguous paths and searches beyond titles',()=>{
    expect(resolveNote('作业',titles[1],notes)?.path).toBe(titles[0])
    expect(resolveNote('课题/作业',titles[1],notes)?.path).toBe(titles[2])
    expect(resolveNote('作业',titles[3],notes)).toBeUndefined()
    expect(searchNotes(notes,'内容',n=>n.text)[0].note.path).toBe(titles[0])
    expect(directoryItems(['讲义','课题','资料'],notes,new Set(['讲义']),titles[0])
      .filter(i=>i.note).map(i=>i.path)).not.toContain(titles[0])
  })
})
