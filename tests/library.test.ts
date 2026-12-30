// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { localShelf } from '../scripts/library'
import { clean, changeShelf, formatForDisk, paired, validatePath, vacant } from '../src/library/model'

const dirs:string[]=[]
function setup() {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'md2ppt-test-'))
  dirs.push(root)
  const file=path.join(root,'文稿-ppt.md')
  fs.writeFileSync(file,'# 演示')
  return {root,file,...localShelf(root,file)}
}
afterEach(()=>{
  for(const root of dirs.splice(0)) fs.rmSync(root,{recursive:true,force:true})
})

describe('markdown library',()=>{
  it('pairs local notes and decks, preserving BOM and line endings on save',()=>{
    const text='\uFEFF# 课题\r\n\r\n开始'
    expect(formatForDisk(clean(text),text)).toBe(text)
    expect(paired('课程/第一讲.md')).toBe('课程/第一讲-ppt.md')
    expect(paired('课程/第一讲-ppt.md')).toBe('课程/第一讲.md')
  })
  it('creates, saves, moves, trashes and restores in the project without collisions',()=>{
    const {root,apply,list}=setup()
    apply({op:'folder',path:'课程/第一期'})
    const note='课程/第一期/新文稿.md'
    apply({op:'save',path:note,expected:null,text:'# 课程'})
    expect(fs.readFileSync(path.join(root,note),'utf8')).toBe('# 课程')
    expect(vacant(list(),note)).toBe('课程/第一期/新文稿 2.md')
    expect(()=>apply({op:'save',path:note,expected:null,text:'覆盖'})).toThrow('同名')
    expect(()=>apply({op:'move',path:note,expected:'# 课程',to:'文稿-ppt.md'})).toThrow('同名')
    apply({op:'save',path:note,expected:'# 课程',text:'改好'})
    const moved='新建/课程原稿.md'
    apply({op:'move',path:note,expected:'改好',to:moved})
    expect(fs.existsSync(path.join(root,note))).toBe(false)
    apply({op:'trash',path:moved,expected:'改好'})
    expect(list().notes.find(n=>n.path===moved)?.trashed).toBe(true)
    apply({op:'save',path:moved,expected:null,text:'另外一份'})
    expect(()=>apply({op:'restore',path:moved,expected:'改好',to:moved})).toThrow('同名')
    apply({op:'restore',path:moved,expected:'改好',to:note})
    expect(fs.readFileSync(path.join(root,note),'utf8')).toBe('改好')
    expect(fs.readFileSync(path.join(root,moved),'utf8')).toBe('另外一份')
  })
  it('protects references and rejects stale writes and disappearing files',()=>{
    const {file,list,apply}=setup()
    const before=list()
    const note=before.notes[0]
    expect(note.fixed).toBe(true)
    expect(()=>apply({op:'trash',path:note.path,expected:note.text})).toThrow('引用')
    expect(()=>apply({op:'move',path:note.path,expected:note.text,to:'新.md'})).toThrow('引用')
    fs.writeFileSync(file,'其他人修改')
    const edit={op:'save',path:note.path,text:'本地',expected:note.text} as const
    expect(()=>apply(edit)).toThrow('其他地方')
    expect(fs.readFileSync(file,'utf8')).toBe('其他人修改')
    expect(changeShelf(before,edit).notes[0].text).toBe('本地')
    fs.unlinkSync(file)
    expect(()=>apply(edit)).toThrow('其他地方')
  })
  it('only accepts local visible markdown, including inside new folders',()=>{
    for(const value of ['../x.md','\\x.md','/x.md','C:/temp/a.md','a.md:alt.md','.git/a.md','assets/a.md',
      'x/../y.md','附件//课程.md','aux.md','a.md.exe','x./a.md','名字 /a.md','目录/.md','x\0.md'])
      expect(()=>validatePath(value),value).toThrow()
    const {root,list,apply}=setup()
    const other=setup()
    fs.symlinkSync(other.root,path.join(root,'link'),'junction')
    fs.linkSync(other.file,path.join(root,'hard.md'))
    expect(list().notes).toHaveLength(1)
    expect(()=>apply({op:'save',path:'link/sample.md',text:'x',expected:null})).toThrow()
    expect(()=>apply({op:'save',path:'hard.md',text:'x',expected:null})).toThrow()
    expect(other.list().notes).toHaveLength(0)
    expect(fs.readFileSync(other.file,'utf8')).toBe('# 演示')
    expect(fs.existsSync(path.join(other.root,'sample.md'))).toBe(false)
  })
})
