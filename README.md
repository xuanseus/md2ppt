# MD2PPT

[English](README.en.md) · [组件手册](docs/components.md) · [布局手册](docs/layouts.md) · [完整示例](md/components-ppt.md)

用 Markdown 写可以现场操作的网页演示。开发时打开可视化组件中心，构建后直接进入放映。放映占满一屏，点击、滚轮和键盘共用一条演示进度。

试试[互动网页示例](md/workshop-ppt.md)。第 2 页可以切换语言，第 3 页从目录跳转，第 8 页看代码高亮如何跟随网页变化。第 10 页可以计时练习、修改欢迎语并下载网页。

- **100 个组件**，含图表、代码、图像、白板、随堂练习、项目管理等 13 个分类。
- **30 套组合布局**，分为图文叙事、开场与收尾、数据报告、方案汇报、开发讲解与课堂互动。每套都可以拆成普通组件再组合。
- **28 个入场效果、4 种转场、6 种场景背景**，另有纯色和自动模式，支持系统减少动态效果偏好。
- **7 个主题套件、42 套配色**，同一份文稿、预览和缩略图共用舞台与配色。

## 开始使用

本项目使用 Node.js 和 npm 开发，已在 Node.js 22.17 上验证。

```sh
npm ci
npm run dev
```

以终端显示的地址为准。开发端口默认是 5173。

| 打开 | 适合做什么 |
| --- | --- |
| [文稿库](http://localhost:5173/#library) | 按文件夹和标签管理多份文章及幻灯片，支持搜索、双向链接、分栏编辑和直接放映 |
| [组件中心](http://localhost:5173/#studio/bento) | 找一个组件，调参数，复制 Markdown |
| [组合布局](http://localhost:5173/#layout/field) | 从一页完整设计开始编辑 |
| [文稿副本](http://localhost:5173/#project/1) | 在当前项目的副本里选页，插入组件、换布局、调入场效果 |
| [交互示例](http://localhost:5173/#demo/1) | 用 9 页认识 15 个核心组件 |
| [追光手记](http://localhost:5173/#showcase/1) | 12 页摄影示例，试用图表联动、拖动对比和逐行代码讲解 · [源码](md/追光手记-ppt.md) |
| [组件巡览](http://localhost:5173/#catalog/1) | 逐页操作 100 个组件 |
| [布局巡览](http://localhost:5173/#layouts/1) | 逐页查看 30 套组合 |
| [放映文稿](http://localhost:5173/#deck/1) | 放映 `.env` 指向的文稿，保存后热更新 |

巡览时按 `Esc` 进入当前示例的编辑器。链接末尾的数字是从 1 开始的页码。

### 文稿库和编辑快捷键

从「文稿库」管理项目内的 Markdown。窄屏可从「放映选项」进入。文件树、列表、星标和全文搜索共用同一组文稿。新建时可以选文章或幻灯片，输入 `课程/第一讲` 就能按目录存放。打开多个标签，切换时保留各自的草稿和撤销记录。

- 用 `[[文稿名]]` 或 `[[目录/文稿名|别名]]` 建立引用，在阅读视图点击跳转。右栏可看大纲、反向链接和当前引用。同目录的 `课名.md` 与 `课名-ppt.md` 会自动配对。重命名或移动后，请同步修改原有引用。
- 在「源码」或「分栏」中插入组件与布局。点「匹配动效」只改草稿，可撤销。选中大纲条目后点「放映」，按 Esc 退出纯放映并返回当前文稿。用底部的「导出 HTML」打包实际预览内容。
- 底栏显示「本机 md/」时，新建、导入、移动、回收和恢复会直接作用于项目 `md/` 内的文件，保存前会比对磁盘版本。回收站位于 `md/.md2ppt-trash/`。项目入口与内置示例可另存为副本，不能直接移动或回收。服务面向本机，不索引隐藏目录、链接、`assets` 或超过 8 MB 的文件。
- 在 `dist/studio.html` 中打开文稿库时，底栏显示「浏览器本地」。文稿保存在当前浏览器，清理数据前请下载备份。两种模式的未保存草稿都只在当前浏览器标签页暂存。Ctrl + S 在开发模式会写入源文件，请先确认底栏位置。
- 快捷键参考 [Typora 官方文档](https://support.typora.io/Shortcut-Keys/)。侧栏键盘图标可查看当前平台键位并执行命令。浏览器可能优先占用部分组合键。输入法组词、弹窗与正式放映各自处理按键。

| 常用操作 | Windows / Linux | macOS |
| --- | --- | --- |
| 快速打开、保存、另存为 | Ctrl + P / S / Shift + S | ⌘ + Shift + O、⌘ + S、⌘ + Shift + S |
| 查找、替换 | Ctrl + F / H | ⌘ + F / H |
| 加粗、斜体、下划线、链接 | Ctrl + B / I / U / K | ⌘ + B / I / U / K |
| 标题、正文 | Ctrl + 1–6 / 0 | ⌘ + 1–6 / 0 |
| 代码块、引用 | Ctrl + Shift + K / Q | ⌘ + Option + C / Q |
| 源码切换、侧栏 | Ctrl + /、Ctrl + Shift + L | ⌘ + /、⌘ + Shift + L |
| 专注、打字机 | F8 / F9 | F8 / F9 |

### 用组件中心组一页

1. 用 `/` 搜索名称、用途或组件标识。在「组件总览」或「布局总览」中按分类看缩略图，点星标收藏，也能把筛选到的原始示例合并下载。
2. 点击预览中的卡片或在属性下拉框选择子组件，调整标题、数值、跨行跨列、入场和触发方式。参数改动会写回下方的 Markdown。把光标移入另一页的源码即可切换预览。
3. 点击「插入组件」，选择追加到本页、插入光标处、在本页后新建或在末尾新建。要嵌套组件，把光标放在容器的结束行之前。选择「放映预览」从当前页试讲。
4. 用 `Ctrl / ⌘ + Z` 撤销，用 `Ctrl / ⌘ + Shift + Z` 重做。草稿按示例保存在当前标签页的会话存储里。**关闭标签页前请下载或复制**。重置也能撤销。

编辑示例不会改写项目文件。「打开 MD」在浏览器里临时放映本地文本，不会上传文件。相对路径按当前网页地址解析，含本地图片或视频的文稿建议配置项目资源目录。

点工具栏中的「界面外观」可以跟随系统或固定使用浅色、深色。编辑器外观独立于幻灯片配色。「减少透明度」同时作用于编辑器和放映器，可在放映设置里随时切换。外观偏好只保存在当前浏览器。手机上从底部浮栏选择组件、动画、主题或布局，点预览旁的滑杆图标打开参数设置。

### 给当前项目添加组件

在「放映选项」中点击「编辑文稿副本」。用预览下方的页码切换页面。选择组件会追加到本页，选择整套布局会插入到本页之后。「页面设置」可以修改有标题页面的标题、布局、背景、入场和转场。网格子组件可随时「恢复自动排布」。

未修改的副本会跟随源文件更新。有草稿时优先保留草稿，点击「重置」重新载入原稿。「放映副本」从首页开始，「放映预览」从当前页开始。要看原稿，在旁边的菜单中选「放映项目原稿」。下载副本后可自行选择是否将它设为新的项目文稿。

### 导出一个 HTML 文件

点击右上角「导出 HTML」。在「文稿副本」中会导出当前修改后的整套文稿。在组件或布局页，主按钮导出项目原稿，要导出手上的示例或上次打开的本地 MD，请用「放映选项」里的对应条目。

双击下载好的 `.html` 即可放映。动画、交互、当前配色和引用的本地媒体都在文件里，拷贝这一个文件即可。独立放映器没有编辑器入口。将鼠标移到屏幕底部可以呼出控制栏，按 `F` 进入全屏。网页里的外部资料链接仍需联网。

## 写 Markdown

下例第一屏介绍主题，第二屏的计数器和进度条会实时联动。第三屏等讲完两个步骤，再显示结论。

```markdown
# 体验开放日 {layout: cover, scene: hills, anim: fade-up}

今天最多接待 20 位访客。

---

## 还有多少座位？

:::counter {title: 报名人数, value: 6, min: 0, max: 20, bind: people, unit: 人}
:::progress {title: 座位使用率, type: bar, bind: people, factor: 5}
:::
:::

---

## 入场流程

:::grid {cols: 2, gap: 16, anim: stagger-up}
:::steps {mode: hide}
- 核对 | 查看预约信息
- 签到 | 确认到场人数
:::
:::card {title: 可以入场了, tone: accent, trigger: step, anim: pop}
请沿右手边通道入场。
:::
:::
```

- 在组件和代码围栏之外，用独占一行的 `---` 显式分页。`#` 到 `######` 标题通常另起一页。页面指定 `layout` 时，更深且未指定布局的标题留在本页。
- `:::名称 {参数: 值}` 开始组件，独占一行的 `:::` 逐层闭合。包含逗号或引号的值用双引号并转义。`grid`、`bento`、`card` 等容器可嵌套。`tabs`、`accordion`、`split` 等用 `####` 划分面板。
- `span` 和 `rows` 控制网格中的横纵跨度。`bind` 在同一页内共享数值，`factor` 给指标或进度设置倍率。每个变量使用一个初始值，多个输入控件联动时建议统一范围和步长。
- `trigger: step` 让组件等待一次推进。`anim` 设置入场效果，`duration`、`delay`、`stagger` 单位为毫秒，`ease` 选择缓动曲线。标签和折叠面板内的步骤独立控制。`anim: none` 关闭对应入场。
- `tabs` 和 `code-tabs` 可设置 `advance: step`，用翻页笔逐个切换标签。标题中写 `{design: workshop, home: 2, transition: depth}` 可启用课堂排版、返回第 2 页的目录按钮和推进转场。转场可选 `glide`、`dissolve`、`depth`、`cut`。
- `chart`、`donut`、`radar` 可用 `advance: step` 逐点讲解。`scatter`、`treemap`、`slope`、`kpi`、`table` 设为相同的 `sync` 组名后按唯一标签同步选择。表格用首列匹配，排序不影响选择。
- `grid` 和 `bento` 支持 `title`、`label` 及 `frame: tiles|sheet|ruled` 三种底板。`card` 用 `treatment: print` 做带题注的照片。单独一页的 `hero` 用 `variant: cinema` 做满版封面。`code-focus` 的 `notes` 用竖线分隔，依次对应 `lines` 的各组。
- 页标题中的 `caption` 为总览和搜索指定名称，不在画面中多加一行。页标题还可写 `{label: 第 2 章, scene: orbit}`。背景值有 `auto`、`plain`、`wave`、`orbit`、`hills`、`mesh`、`dots`、`pixels`。
- 单独一行的 HTML `<img>` 或 `<video>` 可生成媒体页。要将图片留在正文中，使用 `![图片说明](./assets/photo.jpg)`。`summit`、`lake`、`ridge` 是内置[示例图](docs/asset-notes.md)。
- 代码围栏内原样保留标题、分页符和组件语法。JavaScript、TypeScript、HTML、CSS、JSON、Java、Python、Shell、SQL 有内置高亮，其他语言显示为纯文本。终端组件只模拟输入和输出。

常用旧文稿中的 `{layout: cover}`、`{layout: two-column}`、`{layout: stats-grid}`、`{anim: fade-in-up}` 等写法可以继续使用。新版本使用统一渲染引擎，旧模板的像素细节和退场动画不逐项复刻。布局手册里的 `field` 等名称是编辑器示例 ID，使用时请复制其 Markdown。

### 从演讲稿生成

在支持项目技能的客户端直接发原稿，或显式使用 `/md2ppt`。[md2ppt 技能](.agents/skills/md2ppt/SKILL.md)会按内容从完整注册表选材，生成同名 `-ppt.md`，搭配动画，验证并打开纯放映页。直接放进目录的文件可在文稿库浏览，自动编排由接收原稿的客户端执行。

维护者可以单独查看候选、查询示例，或处理已经排好的文稿。

```sh
npm run md2ppt -- catalog
npm run md2ppt -- examples source-result browser code-focus
npm run md2ppt -- show "md/课名-ppt.md" --motion
```

`show` 会检查、导出单文件 HTML，并打印本机临时放映地址，按 Ctrl + C 关闭服务。`--motion` 为已经编排好的 `-ppt.md` 补写缺少的动效，保留手动设置。只预演时省略该参数，只导出时附加 `--no-serve`。该命令不修改 `.env` 或 `dist/`。

## 放映操作

放映内容自动适配单屏，页面不滚动。过长的页面会整体缩小，建议保留一句结论并将细节拆页。组件中心的目录、编辑器和页面总览仍可滚动。

| 操作 | 效果 |
| --- | --- |
| 点击空白、向下滚动一次、空格、`→`、`↓`、向左滑 | 前进一步，当前页讲完再换页 |
| 向上滚动一次、`←`、`↑`、向右滑 | 回退一步，页首回到上一页最后一步 |
| `PageUp` / `PageDown`、`Home` / `End` | 直接切页、跳到首页或末页 |
| `O`、数字后按回车 | 打开页面总览、跳至指定页 |
| `R` / `P` / `F` | 重播本页、自动播放（每 3 秒一步）、全屏 |
| `K` / `T` / `A` / `S` | 切换套件、主题、转场、缩放 |
| `Esc` | 取消跳页、关闭面板或退出全屏。从编辑器进入预览时，也可返回编辑器 |

鼠标移到底部或轻触底边即可呼出液态玻璃 Dock。短按套件、主题或缩放会循环切换。长按 0.5 秒，滑到指定选项上松开即可选中，移出面板松开则取消。也可以右键打开菜单，或聚焦按钮后按 `↑` / `↓` 展开、回车确认、`Esc` 取消。

缩放档位为 1×、1.25×（默认）、1.5×。放映器会按剩余留白限制放大幅度，保持整页可见。切换外观会保留当前页、讲解步骤和答题状态。

点 Dock 的页码或按 `O` 进入全局预览。按标题或原页码筛选，只剩一个结果时按回车即可跳转。搜索框内按 `Esc` 清空内容，再按一次关闭总览。

触控板的连续惯性会合并成一次操作。答题、点链接、拖动滑块或在白板书写均可独立操作。`Tab` 可在交互控件间移动。

## 项目配置与离线使用

未配置时默认使用 `md/components-ppt.md`。复制根目录的 `.env.example` 为 `.env` 可指定自己的文稿和资源目录。默认忽略本机配置、`md/` 下的个人文稿与媒体、`dist/`、`exports/` 和验收截图。只有仓库内置的三个示例文稿纳入版本管理。

```env
VITE_MD_FILE_PATH=md/components-ppt.md
VITE_ASSETS_PATH=md/assets
```

更换配置后重启开发服务。编辑已配置的文稿只需保存。使用 `./assets/` 引用资源目录内的图片和音视频。导出时若引用了远程媒体或缺少本地文件，请先将原文件放到资源目录并更新引用。

```sh
npm run check:deck         # 检查当前文稿的语法、跳转、答案、代码行号、网页联动和本地媒体
npm run export             # 按 .env 导出到 exports/文稿名.html
npm run export -- "md/workshop-ppt.md"
npm run build
npm run preview
```

- 用 `npm run check:deck -- "md/文稿名-ppt.md"` 可以检查另一份文稿。命令只读文件，报告页数、页内推进次数、组件种类和媒体数量。预演时仍需核对内容和单屏可读性。
- 运行 `npm run export:gallery` 后，`exports/` 内的 `追光手记.html`、`组件巡览.html` 和 `布局巡览.html` 可以各自离线打开。分别有 12、100 和 30 页，按 `O` 可以搜索并跳页。
- **定稿演示时**，单独分发 `dist/index.html` 即可。它与 `npm run export` 使用同一套放映器。
- **打包后继续编辑时**，打开 `dist/studio.html` 编辑内嵌的文稿副本，修改后再点「导出 HTML」。如需从磁盘读取最新的 MD 和资源，运行当前平台的启动脚本，编辑 `dist/` 中与源文稿同名的副本。前台网页每约 500 毫秒检查一次变化。关掉终端即可停止。直接打开 HTML 时读取的仍是构建时快照。
- **再次构建前**，将要保留的副本改动同步回源文稿。构建会重新生成 `dist/`。

| 平台 | 启动脚本 | 运行依赖 |
| --- | --- | --- |
| Windows | 双击 `dist/start.bat` | Windows PowerShell |
| macOS | `dist/start.command` | Bash、Perl |
| Linux | `bash dist/start.sh` | Bash、Perl |

### 演示字体

西文与数字依次使用本机 Helvetica Neue、Helvetica 和 Arial。中文内嵌[思源黑体 CN 2.005](https://github.com/adobe-fonts/source-han-sans) 的可变字重子集，覆盖组件、布局和随项目提供的文稿，代码保留等宽。新增字符按本机的思源黑体、Noto Sans SC 和系统中文字体回退。

如需扩充离线字形，准备官方 `SourceHanSansCN-VF.ttf` 和带 WOFF 支持的 FontTools，运行 `python scripts/subset-font.py 字体路径.ttf 其他文稿.md` 后重新构建即可。脚本生成 `MD2PPT Han`，随字库附带 [OFL 1.1](src/fonts/OFL.txt)。日常编辑和导出无需 Python。

## 维护与扩展

`src/engine/` 将 Markdown 编译为页、组件树和分步进度。`src/stage/` 统一渲染预览、缩略图和放映。`src/player/` 处理输入与转场。`src/studio/` 提供可视化编辑器。`src/library/` 与 `scripts/library.ts` 管理多文稿、快捷键和本机文件。`src/authoring/` 为技能提供真实示例和动效匹配。`src/ui/` 管理共享的玻璃材质、外观偏好和搜索框。

新组件在 `src/blocks/catalog.ts`、`extensions.ts` 或 `families/*.ts` 注册字段与示例，在 `src/blocks/views/` 放置同名 Vue 文件，并在 `src/studio/presets.ts` 注册图标。组合布局写在 `src/studio/layouts.ts`。更改目录后更新相关数量断言和手册。

```sh
npm run docs       # 由注册表生成组件与布局手册
npm run check      # 类型、测试、手册一致性、真实热更新、生产构建与单文件检查
```

Vue 3 · TypeScript · Vite · marked · DOMPurify · Shiki · GSAP · [MIT](LICENSE)
