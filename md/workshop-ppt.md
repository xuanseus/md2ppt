# {layout: cover, design: workshop, caption: 双语欢迎页, scene: plain, transition: dissolve}

:::hero {variant: cinema, title: 双语欢迎页, image: lake, label: MD2PPT  /  互动示例, action: 试一下, page: 2, shade: 64, anim: stagger-focus}
用一个按钮，在两句问候之间切换。
:::

---

## 按两次，标题会变成什么？ {layout: grid, cols: 2, label: 效果预览, home: 3, design: workshop, scene: dots}

:::steps {title: 试着预测下一步, sync: greeting, anim: stagger-left}
- 打开 | Hello World
- 点一次 | 你好，世界！
- 再点一次 | Hello World
:::

:::browser {url: index.html, mode: greeting, sync: greeting, tools: hide, anim: lens}
:::

---

## 从哪一步开始？ {layout: grid, cols: 2, label: 目录, design: workshop, scene: plain}

:::photo {image: summit, alt: 日出时的山尖, anim: aperture}
:::

:::agenda {title: 选择一个环节, anim: stagger-right}
- 4 | 在本地预览
- 6 | 拆解页面
- 8 | 跟着点击读代码
- 10 | 做自己的欢迎页
:::

---

## 先确认开发工具 {layout: grid, cols: 2, label: 本地预览, home: 3, design: workshop, scene: plain}

:::terminal {title: 终端, speed: 50, anim: wipe}
$ node --version
v22.17.0
$ npm --version
10.9.2
:::

:::card {title: 版本号只是示例}
在 [Node.js 官网](https://nodejs.org/) 下载开发环境，打开终端执行左侧的两条命令。

只想体验网页？直接到第 10 页下载 HTML 即可。
:::

---

## 在项目目录里启动 MD2PPT {layout: grid, cols: 2, label: 本地预览, home: 3, design: workshop, scene: plain}

:::terminal {title: 终端, speed: 44, anim: wipe}
$ npm ci
安装项目依赖
$ npm run dev
按终端显示的地址打开组件中心
:::

:::callout {title: 打开示例}
进入文稿库，找到 **workshop-ppt.md**，点击放映。
:::

---

## 一次切换需要哪三件事？ {layout: stack, label: 页面结构, home: 3, design: workshop, scene: plain}

:::tabs {advance: step, anim: aperture}
#### 写标题
用 `<h1>` 记录当前可见的问候语。
#### 放按钮
用 `<button>` 接收点击。按钮的文字始终是「切换语言」。
#### 交换文字
先保存当前标题，再替换文字。下次点击时，把保存的内容写回标题。
:::

---

## 动手前想一想 {layout: stack, label: 随堂测验, home: 3, design: workshop, scene: plain}

:::quiz {answer: B, anim: stagger-left}
切换后还想恢复原来的文字，该怎么做？
- A. 每次都写入同一句话
- B. 覆盖之前先保存当前文字
- C. 删掉按钮
:::

---

## 一次点击，两句话交换位置 {layout: grid, cols: 2, label: 代码联动, home: 3, design: workshop, scene: plain}

:::code-focus {title: 交换标题, lang: javascript, lines: 1|3-6|4-6, notes: "先备好下一句|第一次交换，变量留住英文|再次点击，英文回到标题", sync: swap, anim: wipe}
```javascript
let next = "你好，世界！"

button.onclick = () => {
  const previous = title.textContent
  title.textContent = next
  next = previous
}
```
:::

:::browser {url: index.html, mode: greeting, sync: swap, tools: hide, anim: slide-left}
:::

---

## 在哪里能找到这两句话？ {layout: stack, label: 源码对照, home: 3, design: workshop, scene: plain}

:::code-tabs {title: 初始文字和备用文字, advance: step, anim: fade-up}
#### HTML
```html
<h1 id="title">Hello World</h1>
<button id="button">切换语言</button>
```
#### JavaScript
```javascript
const title = document.querySelector("#title")
const button = document.querySelector("#button")
let next = "你好，世界！"
```
:::

---

## 做一张自己的欢迎页 {layout: grid, cols: 5, gap: 24, label: 两分钟练习, home: 3, design: workshop, scene: plain}

:::countdown {span: 2, title: 轮到你了, seconds: 120, anim: pop}
写两句问候，切换两次，再下载网页。
:::

:::browser {span: 3, mode: greeting, edit: show, url: index.html, greeting: "Good morning!", alternate: 早上好！, anim: lens}
:::

<small>下载的 index.html 可以用浏览器直接打开。</small>

---

## 离线打开，再试一次 {layout: grid, cols: 2, label: 检查结果, home: 3, design: workshop, scene: plain}

:::checklist {title: 逐项检查, anim: stagger-up}
- [ ] 找到下载的 index.html
- [ ] 双击打开网页
- [ ] 确认初始文字
- [ ] 点击按钮，出现第二句话
- [ ] 再点一次，第一句话回来了
:::

:::photo {image: ridge, alt: 金色光线里的山脊, anim: lens}
:::

---

# {layout: cover, design: workshop, caption: 练习完成, scene: plain, transition: dissolve}

:::hero {variant: cinema, title: "你好，世界！", image: ridge, label: MD2PPT  /  练习完成, action: 回到目录, page: 3, shade: 60, anim: stagger-up}
下一步，给同学写两句专属问候。
:::
