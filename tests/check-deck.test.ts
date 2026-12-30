import { describe, expect, it } from 'vitest'
import { checkDeck } from '../src/export/check'
import { planExport } from '../src/export/package'

const check = (source:string) => checkDeck(source,document)

describe('deck rehearsal',()=>{
  it('checks navigation against the whole deck and reports original line numbers',()=>{
    const source = [
      '# 导航 {home: 3}', ':::hero {action: 试试看, page: 4}', ':::',
      ':::agenda','- 2 | 正文', '- 9 | 结尾',':::','---','# 正文',
    ].join('\n')
    const {pages,issues} = check(source)
    expect(pages).toBe(2)
    expect(issues.map(i=>i.line)).toEqual([1,2,4])
    expect(issues[0].message).toContain('返回按钮')
    expect(issues[1].message).toContain('封面按钮')
    expect(issues[2].message).toContain('结尾')
    expect(check('').issues[0].message).toContain('没有可放映的页面')
  })

  it('validates answer letters and the complete range of each code highlight',()=>{
    const source = [
      ':::quiz {answer: C}', '- 甲', '- 乙', ':::',
      ':::multi-quiz {answer: AC}', '- 甲', '- 乙', ':::',
      ':::code-focus {lines: 1|2-3, notes: 开始}', '~~~js', 'let a=1', 'a++','~~~', ':::',
    ].join('\n')
    const {issues} = check(source)
    expect(issues.map(i=>i.line)).toEqual([1,5,9,9])
    expect(issues.map(i=>i.message).join(' ')).toMatch(/quiz.*multi-quiz.*2 行.*notes/)
    const valid=source.replace('answer: C','answer: B').replace('AC','AB')
      .replace('2-3','2').replace('开始','开始|结束')
    expect(check(valid).issues).toEqual([])
    expect(check(valid.replace('1|2','2-1|0')).issues[0].message).toContain('高亮范围')
  })

  it('isolates panel and page steps and requires a unique track per linked browser',()=>{
    const steps = ':::steps {sync: greet}\n- English\n- 中文\n:::'
    const example = ':::browser {mode: greeting, sync: greet}\n:::'
    for(const src of [example,steps+'\n---\n'+example, [steps,steps,example].join('\n'),
      [':::tabs','#### 甲',steps,example,':::'].join('\n')]){
      expect(check(src).issues.map(i=>i.message)).toEqual([expect.stringContaining('greet')])
    }
    expect(check([example,steps].join('\n'))).toMatchObject({cues:1,issues:[]})
  })

  it('lists bad media together while retaining valid files and the fail-fast export behavior',()=>{
    const src = ['# 图集',':::photo {image: https://example.com/sample.webp}',':::',
      '---','# 照片','![本地](./assets/ok.jpg)',':::photo {image: ./assets/../other.png}',':::'].join('\n')
    const {issues,paths} = check(src)
    expect(issues.map(i=>i.line)).toEqual([2,7])
    expect(paths).toEqual(['ok.jpg'])
    expect(()=>planExport(src,document)).toThrow('无法离线打包媒体')
  })
})
