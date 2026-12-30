import { describe, expect, it } from 'vitest'
import { compile } from '../src/engine/compile'
import { library } from '../src/blocks/catalog'
import { tours } from '../src/studio/collection'
import cn from '../README.md?raw'
import en from '../README.en.md?raw'
import componentBook from '../docs/components.md?raw'
import layoutBook from '../docs/layouts.md?raw'
import skill from '../.agents/skills/md2ppt/SKILL.md?raw'
import claudeSkill from '../.claude/skills/md2ppt/SKILL.md?raw'

function samples(markdown:string) {
  return Array.from(markdown.replace(/\r\n/g,'\n').matchAll(/^(`{3,})markdown\n([\s\S]*?)\n\1$/gm), m=>m[2])
}

describe('copyable documentation',()=>{
  it('keeps the generation guides in sync with real component and layout IDs',()=>{
    expect(skill).toBe(claudeSkill)
    expect(samples(skill)).toHaveLength(1)
    const deck = compile(samples(skill)[0],library)
    expect(deck.issues).toEqual([])
    expect(deck.pages).toHaveLength(3)
    for(const item of tours.layouts) expect(skill).toContain('`'+item.name+'`')
    for(const row of skill.split('\n').filter(s=>s.startsWith('| ') && s.includes('`'))) {
      const ids = Array.from(row.split('|')[2].matchAll(/`([\w-]+)`/g), m=>m[1])
      for(const name of ids) expect(library.get(name),name).toBeDefined()
    }
  })
  for(const [language,content] of Object.entries({cn,en})) {
    it('presents the three-page '+language+' tutorial with a final reveal',()=>{
      const blocks = samples(content)
      expect(blocks).toHaveLength(1)
      const deck = compile(blocks[0],library)
      expect(deck.issues).toEqual([])
      expect(deck.pages.map(p=>p.cues)).toEqual([0,0,2])
    })
  }
  for(const [name,content] of Object.entries({catalog:componentBook,layouts:layoutBook})) {
    it('round-trips all '+name+' snippets in tour order',()=>{
      const blocks = samples(content)
      expect(blocks).toEqual(tours[name as keyof typeof tours].map(item=>item.example))
      const deck = compile(blocks.join('\n\n---\n\n'),library)
      expect(deck.issues).toEqual([])
      expect(deck.pages).toHaveLength(blocks.length)
    })
  }
})
