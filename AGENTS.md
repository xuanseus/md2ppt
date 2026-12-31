# MD2PPT — Markdown 实时渲染 PPT

用 Markdown 生成横向翻页的网页演示。开发时默认进入可视化组件中心，构建后默认放映项目文稿。展示内容按页适配一屏。

## AI 生成 PPT

用户只提供一份原稿、演讲稿或课件提纲，或提出制作演示时，直接使用内置 `md2ppt` 技能。按内容从当前组件与组合布局中选材，保留原稿，生成同名 `-ppt.md`，编排交互与动效，检查并实际打开独立放映页。无需用户输入命令。用户另有明确任务或只要方案、源码时，遵循其指定范围。

- [生成规则](.agents/skills/md2ppt/SKILL.md)包含选材、节奏、布局、参数和示例。
- [100 个组件](docs/components.md)覆盖 13 个分类，各有可直接放映的 Markdown 与参数表。
- [30 套组合布局](docs/layouts.md)包含图文叙事、开场与收尾、数据报告、方案汇报、开发讲解和课堂互动。复制示例结构即可继续组合。
- [交互示例](md/components-ppt.md)用 9 页串联最初的 15 个核心组件。

## 快速开始

```sh
npm ci
npm run dev
npm run build
npm run preview
```

开发端口以终端为准，默认地址是 [http://localhost:5173](http://localhost:5173)。常用入口有 [组件中心](http://localhost:5173/#studio/bento)、[布局编辑器](http://localhost:5173/#layout/field)、[项目文稿](http://localhost:5173/#deck/1)、[交互示例](http://localhost:5173/#demo/1)、[追光手记](http://localhost:5173/#showcase/1)、[组件巡览](http://localhost:5173/#catalog/1)和[布局巡览](http://localhost:5173/#layouts/1)。

[文稿副本](http://localhost:5173/#project/1)可直接在项目文稿的副本里按页添加组件和布局，下载副本保留改动。默认使用内置文稿。需要切换时，复制根目录的 `.env.example` 为 `.env` 并修改路径。

```env
VITE_MD_FILE_PATH=md/components-ppt.md
VITE_ASSETS_PATH=md/assets
```

配置路径相对于项目根目录。编辑已配置的文稿并保存即可热更新。组件中心可以浏览、搜索、收藏、调参、插入、撤销、重做和下载，编辑示例不会修改源文稿。每个示例的草稿只保留在当前标签页的会话存储中，关闭前可复制或下载。

## 多文稿管理

[文稿库](http://localhost:5173/#library)提供文件树、全文搜索、星标、多标签、回收站、双向链接、大纲和分栏编辑。开发模式只在本机开放 `md/` 读写，Ctrl + S 实际保存文件。离线编辑台在浏览器本地保存。未保存的草稿只在本标签页暂存。支持 Typora 常用快捷键，完整键位见侧栏键盘图标。项目副本入口位于「放映选项」。

在根目录执行 `npm run md2ppt -- catalog` 和 `npm run md2ppt -- examples 布局名 组件名` 读取真实结构。为新编排的课件运行 `npm run md2ppt -- show "md/文稿名-ppt.md" --motion`，读取实际放映地址并打开验证。仅预演已有课件时省略 `--motion`。

## 分页、布局和动画

- 页外层使用独占一行的 `---` 分页。`#` 到 `######` 标题通常另起一页。带 `layout` 的标题会把更深且未声明布局的标题保留在同一页。
- `:::组件名 {参数: 值}` 开始一块，独占一行的 `:::` 结束一块。组件中的标题和分页线保留在内部。`grid`、`bento`、`card` 支持嵌套。`tabs`、`accordion`、`split` 等用 `####` 划分面板。
- 代码围栏内的标题、分页线和标记原样显示。单独一行的 HTML `<img>`、`<video>` 可抽出媒体页。正文配图使用 `![图片说明](./assets/photo.jpg)`。
- 标题可用 `{layout: cover}`、`{layout: two-column}`、`{layout: comparison}`、`{layout: stats-grid}` 指定页面布局，用 `{anim: fade-up}` 等指定入场动画。组合布局需插入完整的 Markdown 结构。
- `trigger: step` 让组件等待下一次推进。`anim` 选择 28 个入场效果之一，`none` 关闭入场。支持 `duration`、`delay`、`ease` 和 `stagger`。面板内部的步骤独立操作。
- `chart`、`donut`、`radar` 可用 `advance: step` 逐点讲解。`scatter`、`kpi`、`treemap`、`slope` 和 `table` 用同名 `sync` 组按标签联动。`caption` 指定只在总览和搜索里出现的名称。参见[追光手记](md/追光手记-ppt.md)。
- 7 个主题套件为 Realtime Beats、Animal Island、Holo Sci-Fi、Pixel Island、水墨中国、Cyberpunk 2077 和 Pixel Retro，各有 6 套配色。`scene` 可选 `auto`、`plain`、`wave`、`orbit`、`hills`、`mesh`、`dots`、`pixels`。

## 放映与控制栏

| 输入 | 操作 |
| --- | --- |
| 单击空白、滚轮向下、空格、右或下方向键、向左滑 | 推进一步，讲完当前页后换页 |
| 滚轮向上、左或上方向键、向右滑 | 回退一步 |
| PageUp / PageDown、Home / End | 直接切页、首尾页 |
| O、数字加回车 | 总览、跳到指定页 |
| F / P / R | 全屏、每 3 秒自动推进、重播本页 |
| K / T / A / S | 套件、主题、转场、缩放。Dock 的套件、主题及缩放可短按循环、长按 0.5 秒滑选 |
| Esc | 关闭面板或退出全屏，编辑器预览可返回组件中心，独立放映版始终留在课件内 |

放映页不滚动。控件和弹窗独立交互，目录、总览与编辑区可以滚动。

## 离线分发

点击「导出 HTML」或运行 `npm run export` 可生成单文件放映版，命令行输出至 `exports/`。`npm run build` 也会生成相同的 `dist/index.html`。文稿、放映器、样式、动画和引用的 `./assets/` 本地媒体全部内嵌，分发时只需这一个 HTML。外部资料链接仍需要联网。

运行 `npm run export:gallery` 另行生成《追光手记》、组件巡览和布局巡览三份单文件放映版，无需更改 `.env`。西文优先 Helvetica Neue 与 Helvetica，中文内嵌思源黑体的[精简字库](src/fonts/OFL.txt)，代码保持等宽。

`dist/studio.html` 可编辑内嵌的文稿副本并重新导出。启动本机服务器后可编辑 `dist/` 下的同名文稿副本，前台页面约每 500 毫秒检查变化。直接打开 HTML 使用构建时快照。重新构建前请将副本改动保存回源文稿。

| 平台 | 启动方式 | 依赖 |
| --- | --- | --- |
| Windows | 双击 `dist/start.bat` | Windows PowerShell |
| macOS | `dist/start.command` | Bash 和 Perl |
| Linux | `bash dist/start.sh` | Bash 和 Perl |

构建自动选择当前平台脚本，源文件位于 `scripts/`，关闭终端即可停止服务器。

## 技术栈与维护入口

Vue 3、TypeScript、Vite、marked、DOMPurify、Shiki、GSAP、vite-plugin-singlefile。`virtual:slides` 提供项目文稿和文件名，`md2ppt:document` 推送热更新。

| 路径 | 职责 |
| --- | --- |
| `src/engine/` | 文档模型、编译、字段校验、动画、分步导航、主题和同页联动 |
| `src/blocks/` | 组件定义、数据处理与同名 Vue 视图 |
| `src/stage/` | 自适应舞台、背景、Markdown 渲染与组件递归 |
| `src/player/` | 放映控制、转场、键盘、滚轮和触摸 |
| `src/export/`、`scripts/player.mjs` | 收集本地媒体，构建和导出独立放映器 |
| `src/library/`、`scripts/library.ts` | 文稿库、草稿、键位、项目文件与回收站 |
| `src/authoring/`、`scripts/author.mjs` | 技能选材、自动动效、验证和单文稿放映 |
| `src/studio/` | 组件中心、布局示例、可视化参数、源码与草稿 |
| `src/kits/*/themes/` | 主题 JSON，套件入口为 `src/engine/theme.ts` |

`npm run docs` 从注册表生成两份参考手册。`npm run check` 执行类型检查、测试、手册核对、热更新验证、生产构建和内嵌资源核对。详见 [README](README.md)。
