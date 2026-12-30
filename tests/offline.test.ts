import { afterEach, describe, expect, it, vi } from 'vitest'
import { packMedia, planExport, renderPresentation } from '../src/export/package'
import { assetPath, installMedia, resolveMedia } from '../src/export/media'
import { greetingPage } from '../src/blocks/greeting'
import { renderMarkdown, imageUrl, plainLabel } from '../src/engine/markdown'
import { usePalette } from '../src/engine/theme'
import { exportSlides } from '../src/studio/export'
import { updatePageHeader } from '../src/engine/syntax'

const shell = '<!doctype html><title>MD2PPT</title><body><!--md2ppt-presentation--><div id="app"></div>'
const parse = (html: string) => new DOMParser().parseFromString(html,'text/html')
afterEach(() => {
  installMedia(undefined)
  localStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('standalone presentation', () => {
  it('keeps tags, replacement characters and literal closing scripts inert', () => {
    const data = {
      title:'欢迎 & </title><script>0</script> $&',
      markdown: '# 课件\n```html\n</script><img src="test" onerror="throw 1">\n```\n$& $1',
      assets:{}, scene:'dots', theme:'sunset-dark',
    }
    const doc = parse(renderPresentation(shell,data))
    expect(doc.title).toBe(data.title)
    expect(doc.scripts).toHaveLength(1)
    expect(doc.querySelector('img')).toBeNull()
    expect(doc.scripts[0].type).toBe('application/json')
    expect(JSON.parse(doc.scripts[0].textContent!)).toEqual(data)
    expect(() => renderPresentation('missing',data)).toThrow('放映器')
    expect(planExport(data.markdown,document)).toEqual({pages:1,paths:[]})
  })

  it('collects only referenced files, including hidden panels and poster/source attributes', () => {
    const md = `# 素材
![A](./assets/a.png)
![山](summit)
[远程文档](https://example.org)
<video controls poster="./assets/a.png"><source src="assets/视频.webm#t=3"></video>

:::tabs
#### 一
:::hero {image: /assets/组图/林%20地.webp}
:::
#### 二
:::image-compare {before: ./assets/a.png?v=3, after: ./assets/b.png}
:::
:::gallery
- ![云](./assets/cloud.avif)
:::
:::story
- ./assets/forest.jpeg | 封面
:::
:::team
- 林 | 主讲 | 课堂 | ./assets/head.jpg
:::
:::

:::terminal
$ echo '<img src="ignore.jpg">'
:::`
    const { paths } = planExport(md,document)
    expect(paths).toEqual(['a.png','视频.webm','组图/林 地.webp','b.png','cloud.avif','forest.jpeg','head.jpg'])
  })

  it('includes inline illustrations and audio while leaving literal HTML lessons alone', async () => {
    const md = `# 文稿 ![标记](./assets/logo.png)

:::hero {variant: product, title: "图示 ![图](./assets/cover.webp)", image: lake}
:::
:::reveal {question: "识别这张图 ![问](./assets/ask.png)"}
<audio src="./assets/解说.mp3"></audio>
:::
:::file-tree
- src/main.ts | ![预览](./assets/view.png)
:::
:::typewriter
请在网页里添加 <img src="photo.jpg">
:::
:::code-tabs
#### index.html
<img src="example.jpg">
:::`
    const { paths } = planExport(md,document)
    expect(paths).toEqual(['logo.png','cover.webp','ask.png','解说.mp3','view.png'])
    const files = await packMedia(paths, async () => 'Yg==')
    installMedia(files)
    const audio = parse(renderMarkdown('<audio src="./assets/解说.mp3"></audio>')).querySelector('audio')
    expect(audio?.controls).toBe(true)
    expect(audio?.getAttribute('src')).toBe('data:audio/mpeg;base64,Yg==')
  })

  it('restores media via the same table in Markdown and in component props',async () => {
    const files = await packMedia(['猫 片.png','clip.mp4'], async () => 'YQ==')
    installMedia(files)
    const src = './assets/猫%20片.png'
    expect(imageUrl(src)).toEqual('data:image/png;base64,YQ==')
    expect(resolveMedia('assets/clip.mp4#t=2')).toEqual('data:video/mp4;base64,YQ==#t=2')
    const doc = parse(renderMarkdown('![测试]('+src+')\n\n<video poster="'+src+'"><source src="/assets/clip.mp4"></video>'))
    expect(doc.querySelector('img')?.getAttribute('src')).toBe(files['猫 片.png'])
    expect(doc.querySelector('source')?.getAttribute('src')).toBe(files['clip.mp4'])
    expect(doc.querySelector('video')?.getAttribute('poster')).toBe(files['猫 片.png'])
    expect(imageUrl('./assets/missing.png')).toBe('')
    expect(imageUrl('https://example.org/outside.png')).toBe('')
  })

  it('reports missing, remote or unsafe media without exporting a partial document',async () => {
    for (const path of ['../file.png','./assets/../file.png','./assets/%2e%2e/x.jpg','assets/%5cfile.png',
      'assets/x.exe','assets//file.png','assets/c:/doc.jpg','https://example.org/file.png','assets/%.jpg']) {
      expect(assetPath(path),path).toBe('')
    }
    expect(() => planExport('![封面](https://example.org/remote.png)',document)).toThrow('无法离线打包')
    expect(() => planExport(':::card\n未结束',document)).toThrow('第 1 行')
    expect(() => planExport('---',document)).toThrow('没有可导出')
    await expect(packMedia(['empty.png'],async ()=>'')).rejects.toThrow('empty.png')
  })

  it('uses the exported palette independently from the presenter’s local preferences', () => {
    localStorage.setItem('md2ppt-palette','island-light')
    localStorage.setItem('md2ppt-scene','plain')
    const picked = usePalette({scene:'mesh',theme:'sunset-dark'})
    expect(picked.theme.value.name).toBe('sunset-dark')
    expect(picked.scene.value).toBe('mesh')
    picked.nextTheme()
    picked.setScene('auto')
    expect(localStorage.getItem('md2ppt-palette')).toBe('island-light')
    expect(localStorage.getItem('md2ppt-scene')).toBe('plain')
  })

  it('downloads the edited source with a single self-contained blob',async () => {
    // FileReader uses setImmediate to deliver real Blob data in jsdom.
    vi.useFakeTimers({ toFake: ['setTimeout'] })
    const fetch = vi.fn(async (url: string) => url.endsWith('/player')
      ? {ok:true,text:async()=>shell}
      : {ok:true,headers:new Headers(),blob:async()=>new Blob(['a'])})
    vi.stubGlobal('fetch',fetch)
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:lesson')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL',Object.assign(class extends URL {},{ createObjectURL, revokeObjectURL }))
    const click = vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{})
    const markdown = '# 草稿\n\n![图](./assets/猫.png)\n---\n# 好了'
    await expect(exportSlides('演示-ppt.md',markdown,'sunset-dark','mesh')).resolves.toEqual({ filename:'演示.html',pages:2,media:1 })
    expect(click).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(fetch.mock.calls.map(args=>args[0])).toContain('./assets/%E7%8C%AB.png')
    const file = createObjectURL.mock.calls[0][0]
    expect(file.type).toContain('text/html')
    const reader = new FileReader()
    const text = await new Promise<string>(resolve=>{
      reader.onload = () => resolve(String(reader.result))
      reader.readAsText(file)
    })
    expect(JSON.parse(parse(text).scripts[0].textContent!)).toEqual({
      markdown,title:'演示',theme:'sunset-dark',scene:'mesh',assets:{'猫.png':'data:image/png;base64,YQ=='},
    })
    vi.advanceTimersByTime(30001)
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:lesson')
  })

  it('keeps a runnable sample and display labels separate from author markup',()=>{
    const sample = greetingPage('<img src=foo>','</script><script>0</script>')
    const doc = parse(sample.html)
    expect(doc.scripts).toHaveLength(1)
    expect(doc.querySelector('h1')?.textContent).toBe('<img src=foo>')
    expect(doc.querySelector('img')).toBeNull()
    expect(doc.scripts[0].textContent).toContain('\\u003c/script>')
    for (const {code} of sample.parts) expect(sample.html).toContain(code)
    expect(plainLabel('**AI** 开发 `HTML`')).toBe('AI 开发 HTML')
    expect(updatePageHeader('# {layout: cover}\n:::hero\n:::',1,'scene','plain')).toContain('# {layout: cover, scene: plain}')
  })
})
