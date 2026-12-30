# MD2PPT · 100 个组件

本文由 `npm run docs` 从注册表生成。启动 `npm run dev` 后，可点击标题在本地组件中心预览。如开发端口有变，请替换链接中的 5173。

每个示例是一页独立的 Markdown。用 `:::` 逐层闭合组件，包含逗号的参数值用双引号包裹。另见[组合布局](layouts.md)。

[布局与卡片](#布局与卡片) · [数据可视化](#数据可视化) · [交互与教学](#交互与教学) · [代码演示](#代码演示) · [内容与叙事](#内容与叙事) · [图像与媒体](#图像与媒体) · [进阶图表](#进阶图表) · [开发图解](#开发图解) · [交互实验](#交互实验) · [演示结构](#演示结构) · [项目与运营](#项目与运营) · [分析框架](#分析框架) · [课堂练习](#课堂练习)

## 通用参数

所有组件均可设置入场方式。`trigger: step` 会等待一次推进，随后播放该组件内部的步骤。标签和折叠等面板里的步骤由面板自身控制。

查看[《追光手记》源码](../md/追光手记-ppt.md)，或[直接放映](http://localhost:5173/#showcase/1)。第 3 页用 `sync` 让散点和表格按标签联动，第 4 页用 `advance: step` 逐点讲解里程，第 9 页用 `notes` 配合高亮代码。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `anim` | 入场效果 | `fade-up` | `fade-up` 向上浮现、`fade` 淡入、`slide-left` 自右滑入、`slide-right` 自左滑入、`slide-down` 向下滑入、`scale` 轻盈缩放、`zoom-out` 远景拉回、`pop` 弹性入场、`tilt` 倾斜归位、`flip` 上下翻转、`turn` 左右翻转、`blur` 模糊聚焦、`wipe` 横向揭幕、`curtain` 纵向展开、`iris` 圆形扩散、`lens` 镜头合焦、`glide` 侧滑归位、`aperture` 对开展幕、`sweep-up` 上推揭幕、`stagger-up` 依次浮现、`stagger-scale` 依次缩放、`stagger-left` 依次左移、`stagger-right` 依次右移、`stagger-pop` 依次弹入、`stagger-focus` 逐层合焦、`stagger-center` 从中间铺开、`stagger-wipe` 逐行揭示、`stagger-cascade` 交错落位、`none` 无动画 |
| `duration` | 持续时间 | `520` | 100 至 1600ms，步长 20 |
| `delay` | 延迟 | `0` | 0 至 2000ms，步长 20 |
| `ease` | 缓动曲线 | `auto` | `auto` 跟随预设、`smooth` 平滑减速、`inout` 先慢后快再慢、`spring` 轻微回弹、`linear` 匀速 |
| `stagger` | 逐项间隔 | `75` | 0 至 300ms，步长 5 |
| `trigger` | 触发方式 | `auto` | `auto` 自动入场、`step` 演示时分步出现 |

以下两项设置子组件在网格中的位置。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `span` | 占用列数 | `1` | 1 至 6，步长 1 |
| `rows` | 占用行数 | `1` | 1 至 4，步长 1 |

## 布局与卡片

### [Bento 网格](http://localhost:5173/#studio/bento) · `:::bento`

用不同尺寸的内容块，组合图片、图表和关键指标。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `cols` | 网格列数 | `4` | 2 至 6，步长 1 |
| `gap` | 间距 | `14` | 0 至 40px，步长 1 |
| `radius` | 圆角 | `18` | 0 至 36px，步长 1 |
| `frame` | 分栏外观 | `tiles` | `tiles` 独立卡片、`sheet` 连续画纸、`ruled` 栏目分隔 |
| `title` | 标题 | 留空 | 文本 |
| `label` | 眉题 | 留空 | 文本 |
| `direction` | 主卡位置 | `left` | `left` 左侧、`right` 右侧 |

````markdown
:::bento {cols: 4, gap: 12, radius: 21, anim: stagger-focus, stagger: 110, duration: 680}
:::card {image: summit, title: 追逐日照金山, label: ALPINE JOURNAL}
梅里雪山 · 云南
:::
:::chart {title: 海拔变化, type: line, unit: m}
- 06:00 | 2450
- 07:00 | 2780
- 08:00 | 2710
- 09:00 | 3210
- 10:00 | 3370
- 11:00 | 3280
- 12:00 | 3690
- 13:00 | 3920
:::
:::metric {title: 徒步里程, value: 18.6, unit: km, tone: accent}
:::
:::progress {title: 路线进度, value: 78, type: ring}
:::
:::
````

### [分栏布局](http://localhost:5173/#studio/grid) · `:::grid`

按列对齐多组内容，子组件可独立跨行、跨列。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `cols` | 网格列数 | `3` | 1 至 6，步长 1 |
| `gap` | 间距 | `14` | 0 至 40px，步长 1 |
| `radius` | 圆角 | `18` | 0 至 36px，步长 1 |
| `frame` | 分栏外观 | `tiles` | `tiles` 独立卡片、`sheet` 连续画纸、`ruled` 栏目分隔 |
| `title` | 标题 | 留空 | 文本 |
| `label` | 眉题 | 留空 | 文本 |

````markdown
:::grid {cols: 3, gap: 16, frame: ruled, anim: stagger-center, stagger: 140}
:::card {label: 01 / HTML, title: 结构}
**网页的骨架**

用标题、段落和图片组织信息。
:::
:::card {label: 02 / CSS, title: 样式, tone: accent}
**网页的外观**

用色彩、字体与布局表达层次。
:::
:::card {label: 03 / JS, title: 交互}
**网页的行为**

用事件响应每一次点击。
:::
:::
````

### [聚光卡片](http://localhost:5173/#studio/card) · `:::card`

把图文或其他组件放进卡片，指针移动时跟随光影。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `label` | 眉题 | 留空 | 文本 |
| `image` | 背景图 | 留空 | summit 或 ./assets/photo.jpg |
| `tone` | 卡片样式 | `normal` | `normal` 标准、`accent` 强调色、`soft` 浅色、`plain` 透明 |
| `radius` | 圆角 | `18` | 0 至 36px，步长 1 |
| `treatment` | 图文关系 | `overlay` | `overlay` 文字叠图、`print` 照片与图注 |
| `height` | 图片最低高度 | `10` | 5 至 28em，步长 1 |
| `position` | 纵向取景 | `41` | 0 至 100%，步长 1 |
| `effect` | 悬停效果 | `spotlight` | `spotlight` 聚光、`tilt` 轻倾斜、`none` 无 |

````markdown
:::card {image: summit, title: 山的另一面, label: FIELD NOTES / 01, effect: tilt}
清晨六点，第一束光越过雪线。
:::
````

### [可调分栏](http://localhost:5173/#studio/split) · `:::split`

拖动分隔条调整左右比例，两栏都能容纳其他组件。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `ratio` | 左栏宽度 | `54` | 25 至 75%，步长 1 |

````markdown
:::split {ratio: 54}
#### 拍摄地点
:::card {image: lake, title: 冰湖, label: LOCATION}
海拔 3,240 m
:::
#### 取景笔记
逆光时让雪峰落在画面上方，给湖面留出倒影的空间。
:::
````

### [层叠卡组](http://localhost:5173/#studio/stack) · `:::stack`

多张卡片叠放，按讲解顺序翻出下一张。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `depth` | 堆叠距离 | `10` | 3 至 20px，步长 1 |

````markdown
:::stack {title: 路线信息卡}
#### 01 / 路线
全程 **18.6 km**，沿途设置四个休息点。
#### 02 / 装备
带好外套、地图、相机和水。
#### 03 / 集合
日出前一小时，在北门集合。
:::
````

### [伸缩面板](http://localhost:5173/#studio/expander) · `:::expander`

将标题收窄成侧栏，点击任意标题展开该组内容。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `active` | 默认面板 | `1` | 1 至 10，步长 1 |

````markdown
:::expander {title: 沿途风景}
#### 雪峰
:::card {image: summit, title: 第一束光}
:::
#### 冰湖
:::card {image: lake, title: 水天一色}
:::
#### 山脊
:::card {image: ridge, title: 归途}
:::
:::
````

### [浏览器画框](http://localhost:5173/#studio/browser) · `:::browser`

双语示例支持改写问候语、查看源码和下载网页。用 sync 关联同页的 steps 或 code-focus，每推进一步切换一次语言，点击网页按钮也可推进讲解。地址栏只显示文字。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `url` | 显示地址 | `localhost:5173` | 文本 |
| `mode` | 浏览器内容 | `slot` | `slot` 嵌套组件、`greeting` 双语网页示例 |
| `greeting` | 初始标题 | `Hello World` | 文本 |
| `alternate` | 切换后标题 | `你好，世界！` | 文本 |
| `sync` | 网页演示联动组 | 留空 | 双语网页跟随同名 steps 或 code-focus |
| `edit` | 现场改写问候语 | `hide` | `show` 显示、`hide` 隐藏 |
| `tools` | 示例工具栏 | `show` | `show` 显示、`hide` 隐藏 |

````markdown
:::browser {url: trek.example/routes}
:::card {title: 去山里走走, label: WEEKEND, image: lake}
周末徒步路线精选
:::
:::
````

### [手机画框](http://localhost:5173/#studio/phone) · `:::phone`

模拟移动端界面，可嵌入真实交互组件与说明。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `time` | 状态栏 | `09:41` | 文本 |

````markdown
:::phone {title: 行程概览}
:::card {image: ridge, title: 山脊路线}
:::
:::progress {title: 今日进度, value: 73, type: bar}
:::
:::
````

## 数据可视化

### [数字指标](http://localhost:5173/#studio/metric) · `:::metric`

数字平滑滚动至目标值，也可以关联滑块实时更新。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 数值 | `0` | -1000000 至 1000000，步长 0.01 |
| `unit` | 单位 | 留空 | 文本 |
| `tone` | 卡片样式 | `normal` | `normal` 标准、`accent` 强调色、`soft` 浅色、`plain` 透明 |
| `bind` | 绑定变量 | 留空 | 与滑块同名，如 load |
| `factor` | 数值倍率 | `1` | 0 至 10×，步长 0.1 |

````markdown
:::metric {title: 本月活跃用户, value: 12860, unit: 人, tone: accent}
较上月增长 16.8%
:::
````

### [进度指示](http://localhost:5173/#studio/progress) · `:::progress`

在环形与线形之间切换，展示目标完成度。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 进度 | `75` | 0 至 100%，步长 1 |
| `type` | 显示形式 | `ring` | `ring` 环形、`bar` 横条 |
| `bind` | 绑定变量 | 留空 | 与滑块同名，如 load |
| `factor` | 数值倍率 | `1` | 0 至 10×，步长 0.1 |

````markdown
:::progress {title: 本周学习进度, value: 76, type: ring}
:::
````

### [动态图表](http://localhost:5173/#studio/chart) · `:::chart`

逐行录入标签和数值。可悬停查看数据，也可跟随讲解逐点揭示。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `type` | 图表类型 | `line` | `line` 折线图、`bar` 柱状图 |
| `unit` | 单位 | 留空 | 文本 |
| `advance` | 切换方式 | `manual` | `manual` 手动选择、`step` 跟随讲解，从首项开始 |

````markdown
:::chart {title: 每日学习时长, type: line, unit: min, advance: step, anim: lens}
- 周一 | 25
- 周二 | 42
- 周三 | 34
- 周四 | 64
- 周五 | 56
- 周六 | 90
- 周日 | 78
:::
````

### [联动滑块](http://localhost:5173/#studio/slider) · `:::slider`

拖动滑块，让同页绑定相同变量的指标与进度同步变化。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `bind` | 绑定变量 | 留空 | 与滑块同名，如 load |
| `unit` | 单位 | 留空 | 文本 |
| `value` | 初始值 | `45` | 0 至 1000，步长 1 |
| `min` | 最小值 | `0` | 0 至 1000，步长 1 |
| `max` | 最大值 | `100` | 1 至 1000，步长 1 |
| `step` | 步长 | `1` | 1 至 50，步长 1 |

````markdown
:::slider {title: 模拟线程负载, bind: load, value: 64, unit: %}
:::grid {cols: 2}
:::metric {title: 估算功耗, bind: load, factor: 1.5, unit: W, tone: accent}
:::
:::progress {title: CPU 使用率, bind: load, type: bar}
:::
:::
:::
````

### [环形占比](http://localhost:5173/#studio/donut) · `:::donut`

用圆弧比较构成比例，选择图例查看各项的数量与百分比。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `unit` | 单位 | 留空 | 文本 |
| `advance` | 切换方式 | `manual` | `manual` 手动选择、`step` 跟随讲解，从首项开始 |
| `thickness` | 圆环宽度 | `14` | 6 至 25，步长 1 |

````markdown
:::donut {title: 行程时间分配, unit: min, anim: stagger-right, stagger: 75}
- 步行 | 240
- 休整 | 60
- 拍照 | 45
- 用餐 | 35
:::
````

### [能力雷达](http://localhost:5173/#studio/radar) · `:::radar`

比较三个以上维度，选择指标后突出对应的半径和得分。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `advance` | 切换方式 | `manual` | `manual` 手动选择、`step` 跟随讲解，从首项开始 |
| `max` | 满分 | `100` | 1 至 1000，步长 1 |

````markdown
:::radar {title: 路线体验, max: 100, anim: stagger-wipe, stagger: 65}
- 景观 | 96
- 交通 | 55
- 路况 | 78
- 住宿 | 65
- 摄影 | 92
- 补给 | 70
:::
````

### [转化漏斗](http://localhost:5173/#studio/funnel) · `:::funnel`

逐阶段观察人数变化，查看相对上一步和总体的转化率。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::funnel {title: 徒步活动报名, unit: 人}
- 查看路线 | 1200
- 收藏行程 | 860
- 提交报名 | 520
- 完成签到 | 480
:::
````

### [交互表格](http://localhost:5173/#studio/table) · `:::table`

粘贴 Markdown 表格，点击列标题排序，点选一行突出重点。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `sync` | 同页联动组 | 留空 | 组名相同，按标签或表格首列联动 |
| `density` | 行间距 | `normal` | `normal` 标准、`compact` 紧凑 |

````markdown
:::table {title: 四条路线对比}
| 路线 | 里程 (km) | 爬升 (m) | 用时 (h) |
| --- | ---: | ---: | ---: |
| 冰湖 | 12 | 560 | 5 |
| 杉林 | 6 | 180 | 2 |
| 山脊 | 18 | 960 | 7 |
| 河谷 | 9 | 280 | 3 |
:::
````

## 交互与教学

### [流程图](http://localhost:5173/#studio/flow) · `:::flow`

按步骤点亮节点、绘制连线，逐段讲解数据流向。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `direction` | 排列方式 | `horizontal` | `horizontal` 横向、`vertical` 纵向 |

````markdown
:::flow {title: 一次网页请求}
- 浏览器 | 输入网址，发送请求
- 网关 | 将请求转发给对应服务
- 应用服务 | 执行业务逻辑，读取数据
- 数据库 | 返回查询结果
:::
````

### [分步讲解](http://localhost:5173/#studio/steps) · `:::steps`

一次讲解一个知识点，可按步骤回退或直接跳转。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `mode` | 后续步骤 | `dim` | `dim` 弱化显示、`hide` 逐步揭示 |
| `sync` | 网页演示联动组 | 留空 | 双语网页跟随同名 steps 或 code-focus |

````markdown
:::steps {title: 从源码到网页}
- 编写 | 用 Markdown 组织内容
- 解析 | 将文本转换成结构化节点
- 渲染 | 按布局组合各个组件
- 演示 | 用空格逐步推进
:::
````

### [标签切换](http://localhost:5173/#studio/tabs) · `:::tabs`

在同一个区域切换不同内容，每个标签页都能嵌套组件。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `active` | 默认标签 | `1` | 1 至 10，步长 1 |
| `advance` | 切换方式 | `manual` | `manual` 手动选择、`step` 跟随讲解，从首项开始 |

````markdown
:::tabs {title: 前端三件套}
#### HTML
**定义结构**

用 `<button>` 声明一个按钮。
#### CSS
**设置外观**

调整按钮的背景、间距与圆角。
#### JavaScript
**响应操作**

监听点击事件，再更新界面内容。
:::
````

### [折叠面板](http://localhost:5173/#studio/accordion) · `:::accordion`

用小标题划分问题，随时展开答案或收起细节。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `active` | 默认展开 | `1` | 0 至 10，步长 1 |
| `mode` | 展开模式 | `multiple` | `multiple` 同时展开、`single` 每次一项 |

````markdown
:::accordion {title: 课前问题}
#### 需要编程基础吗？
从创建第一个网页开始，跟着示例一步步练习。
#### 需要准备哪些工具？
一台电脑、一个浏览器和一个文本编辑器。
#### 如何复习？
修改示例中的参数，对比前后的效果。
:::
````

### [互动问答](http://localhost:5173/#studio/quiz) · `:::quiz`

点击选项获得即时反馈，答对后展示解析，支持重新作答。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `answer` | 正确选项 | `B` | 文本 |
| `question` | 题目 | 留空 | 留空时读取正文 |

````markdown
:::quiz {answer: B}
JavaScript 在网页中主要负责什么？
- A. 定义内容结构
- B. 响应用户交互
- C. 设置页面样式

> JavaScript 监听事件并更新页面，HTML 定义结构，CSS 控制样式。
:::
````

### [翻转揭晓](http://localhost:5173/#studio/reveal) · `:::reveal`

先展示问题，点击卡片或推进一步后揭开答案。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `question` | 问题 | `猜猜答案？` | 文本 |
| `effect` | 揭晓方式 | `flip` | `flip` 翻面、`fade` 淡入 |

````markdown
:::reveal {question: 浏览器如何记住登录状态？}
**Cookie**

浏览器保存服务器给出的会话标识，并在后续请求中按规则携带它。
:::
````

### [任务清单](http://localhost:5173/#studio/checklist) · `:::checklist`

用 Markdown 任务列表记录完成情况，勾选时同步更新进度。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::checklist {title: 出发前检查}
- [x] 下载离线地图
- [x] 检查相机电量
- [ ] 准备饮水和食物
- [ ] 确认当天的天气预报
:::
````

### [课堂计时器](http://localhost:5173/#studio/countdown) · `:::countdown`

可暂停、继续或重置。最后 10 秒数字变红，归零响铃并停在本页。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `seconds` | 计时长度 | `90` | 1 至 3600s，步长 1 |

````markdown
:::countdown {title: 小组讨论, seconds: 90}
如何把沿途采集的海拔数据变成一张图？
:::
````

## 代码演示

### [代码聚焦](http://localhost:5173/#studio/code-focus) · `:::code-focus`

用竖线分隔讲解步骤，行号支持单行、区间和组合。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `lang` | 默认语言 | `javascript` | 文本 |
| `lines` | 高亮行组 | 留空 | 1\|2-4\|5 |
| `notes` | 逐步讲解 | 留空 | 准备数据\|处理数据\|输出结果 |
| `sync` | 网页演示联动组 | 留空 | 双语网页跟随同名 steps 或 code-focus |

````markdown
:::code-focus {title: total.js, lines: 1|3-5|7, notes: 用数组存储三件商品的价格|从零开始逐项累加|打印总价 73, anim: sweep-up}
```javascript
const prices = [12, 25, 36]

function total(items) {
  return items.reduce((sum, n) => sum + n, 0)
}

console.log(total(prices))
```
:::
````

### [模拟终端](http://localhost:5173/#studio/terminal) · `:::terminal`

按顺序演示预设命令和输出。只播放文本，不执行任何命令。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `speed` | 打字间隔 | `32` | 0 至 100ms，步长 1 |

````markdown
:::terminal {title: ~/hello-web, speed: 36}
$ node --version
v22.17.0
$ npm install
added 36 packages in 2s
$ npm run dev
Local  http://localhost:5173/
:::
````

### [代码对比](http://localhost:5173/#studio/diff) · `:::diff`

用加减号标注修改，切换差异、修改前与修改后的完整片段。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `mode` | 默认视图 | `diff` | `diff` 差异、`before` 修改前、`after` 修改后 |

````markdown
:::diff {title: progress.js}
```diff
function progress(km, total) {
-  return km / total * 100
+  if (total <= 0) return 0
+  const percent = km / total * 100
+  return Math.max(0, Math.min(100, percent))
}
```
:::
````

### [项目文件树](http://localhost:5173/#studio/file-tree) · `:::file-tree`

按文件路径生成可展开的目录，点选文件查看用途。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::file-tree {title: trek-app}
- src/main.ts | 创建应用并挂载到页面。
- src/components/Map.vue | 显示徒步线路。
- src/components/Profile.vue | 绘制海拔剖面。
- src/data/routes.json | 保存路线坐标。
- index.html | 浏览器打开的入口文件。
- package.json | 项目依赖和开发命令。
:::
````

## 内容与叙事

### [交互时间线](http://localhost:5173/#studio/timeline) · `:::timeline`

沿时间轴逐站切换，展示每个节点的事件和细节。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `direction` | 方向 | `horizontal` | `horizontal` 横向、`vertical` 纵向 |

````markdown
:::timeline {title: 从日出到日落}
- 05:40 | 营地出发 | 检查相机电量和保暖装备。
- 06:35 | 日照金山 | 第一束晨光落在西侧雪峰。
- 11:20 | 湖边休整 | 在冰湖附近补充饮水和食物。
- 17:10 | 抵达山脊 | 沿山脊小径回到营地。
:::
````

### [方案对比](http://localhost:5173/#studio/compare) · `:::compare`

用小标题划分方案，点击或逐步切换当前讲解的重点。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `emphasis` | 突出方式 | `border` | `border` 描边、`fill` 填充 |

````markdown
:::compare {title: 如何选择路线？}
#### 湖畔轻徒步
**8 km · 3 小时**

- 爬升 220 m
- 沿湖缓行，适合拍摄倒影
- 午后可以返回营地
#### 山脊穿越
**18 km · 7 小时**

- 爬升 960 m
- 视野开阔，能看到完整山脊
- 需要在日出前出发
:::
````

### [重点提示](http://localhost:5173/#studio/callout) · `:::callout`

区分提示、注意事项与结论，正文可放列表或其他组件。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `kind` | 类型 | `tip` | `tip` 技巧、`info` 说明、`warning` 注意、`success` 完成 |

````markdown
:::callout {kind: tip, title: 拍摄小技巧}
给明亮的雪山测光，保留高光里的纹理。拍完后，放大查看山脊边缘是否清晰。
:::
````

### [引用金句](http://localhost:5173/#studio/quote) · `:::quote`

突出一段引文，单独设置作者、出处和文字对齐。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `author` | 署名 | 留空 | 文本 |
| `source` | 出处 | 留空 | 文本 |
| `align` | 对齐 | `left` | `left` 居左、`center` 居中 |

````markdown
:::quote {author: 徒步手记, source: 第 04 天}
抵达山顶前，我最后一次回头，看见早晨走过的路正被云海慢慢盖住。
:::
````

### [打字标题](http://localhost:5173/#studio/typewriter) · `:::typewriter`

逐字展示一句话，支持跳过和重新播放。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `speed` | 打字间隔 | `75` | 15 至 240ms，步长 1 |
| `size` | 文字大小 | `headline` | `headline` 标题、`paragraph` 段落 |

````markdown
:::typewriter {title: 一句话介绍, speed: 85}
用 Markdown 写内容，用交互讲清楚。
:::
````

### [术语释义](http://localhost:5173/#studio/definition) · `:::definition`

显示术语、原文、分类与释义，可按需展开例句。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `term` | 英文名称 | 留空 | 文本 |
| `label` | 分类 | 留空 | 文本 |
| `example` | 例句 | 留空 | 文本 |

````markdown
:::definition {title: 组件, term: Component, label: 前端开发, example: 搜索框可以在多个页面复用。}
一个独立的界面单元，封装自己的外观、数据和交互逻辑。
:::
````

### [图标要点](http://localhost:5173/#studio/bullets) · `:::bullets`

每行设置图标、标题和说明，快速生成多列要点列表。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `cols` | 列数 | `2` | 1 至 4，步长 1 |

````markdown
:::bullets {title: 出发前的四件事, anim: stagger-up}
- 路 | 规划路线 | 确认里程与爬升
- 装 | 整理装备 | 按天气增减衣物
- 时 | 确认时间 | 提前到达集合点
- 伴 | 邀请伙伴 | 和队友分享行程
:::
````

### [思维导图](http://localhost:5173/#studio/mindmap) · `:::mindmap`

从中心主题展开多条分支，点击节点查看关联关键词。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::mindmap {title: 网页开发}
- 结构 | 标题,链接,表格
- 样式 | 颜色,排版,动画
- 交互 | 状态,事件,请求
- 发布 | 构建,部署,监控
:::
````

### [逐句聚焦](http://localhost:5173/#studio/spotlight) · `:::spotlight`

将段落分成短句，讲到哪一句就点亮哪一句。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `dim` | 其他句亮度 | `35` | 10 至 90%，步长 1 |

````markdown
:::spotlight {title: 怎样做出一场好演示？}
- 先写下听众最想知道的问题。
- 再用一个例子把问题讲清楚。
- 最后让听众亲自试一次。
:::
````

## 图像与媒体

### [图片轮播](http://localhost:5173/#studio/gallery) · `:::gallery`

把多张图片排成故事，支持缩略图直达和逐步切换。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `fit` | 图片适配 | `cover` | `cover` 铺满、`contain` 完整 |

````markdown
:::gallery {title: 一日山行}
- ![第一缕晨光](summit) | 06:35 · 雪峰
- ![高山湖泊](lake) | 11:20 · 湖畔
- ![暮色中的山脊](ridge) | 17:10 · 归途
:::
````

### [图片标注](http://localhost:5173/#studio/hotspot) · `:::hotspot`

按百分比标出图中位置，逐个讲解细节，也能点选编号查看。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `image` | 图片 | `summit` | 如 ./assets/peak.webp |
| `title` | 标题 | 留空 | 文本 |
| `alt` | 图片描述 | 留空 | 文本 |

````markdown
:::hotspot {image: summit, title: 观察山体, alt: 清晨的雪山}
- 59,23 | 峰顶 | 山顶最先被晨光照亮。
- 29,44 | 受光面 | 橙色的光线让岩壁纹理更明显。
- 77,47 | 背光面 | 冷色阴影保留了积雪的层次。
:::
````

### [图片对照](http://localhost:5173/#studio/image-compare) · `:::image-compare`

拖动分界线比较两张图。只提供右图时，左侧显示它的黑白版本。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `before` | 左图 | 留空 | 留空使用黑白效果 |
| `after` | 右图 | `lake` | 文本 |
| `left` | 左标签 | `调整前` | 文本 |
| `right` | 右标签 | `调整后` | 文本 |
| `position` | 初始位置 | `45` | 0 至 100%，步长 1 |

````markdown
:::image-compare {after: lake, left: 黑白影调, right: 自然色彩, position: 42}
拖动观察湖水与秋草的色彩对比
:::
````

### [可放大照片](http://localhost:5173/#studio/photo) · `:::photo`

点击照片进入大图浏览，可查看来源和拍摄说明。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `image` | 图片 | `lake` | 文本 |
| `alt` | 描述 | 留空 | 文本 |
| `credit` | 署名 | 留空 | 文本 |

````markdown
:::photo {image: lake, alt: 早晨的冰湖, credit: ALPINE JOURNAL}
金色的草甸和远处的雪峰，一同映在湖里。
:::
````

### [局部放大镜](http://localhost:5173/#studio/magnifier) · `:::magnifier`

用鼠标或触摸移动镜头，方向键微调观察位置。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `image` | 图片 | `summit` | 文本 |
| `zoom` | 放大倍率 | `2.4` | 1.2 至 5×，步长 0.1 |
| `size` | 镜头直径 | `34` | 18 至 60%，步长 1 |

````markdown
:::magnifier {image: summit, zoom: 2.6, size: 34}
移动放大镜，观察岩壁与积雪交界的细节。
:::
````

### [全景平移](http://localhost:5173/#studio/panorama) · `:::panorama`

水平拖动浏览长图，也能用滑杆定位取景区域。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `image` | 图片 | `ridge` | 文本 |
| `position` | 起始位置 | `35` | 0 至 100%，步长 1 |
| `zoom` | 放大倍率 | `1.9` | 1.1 至 3×，步长 0.1 |

````markdown
:::panorama {image: ridge, position: 20, zoom: 2}
从近处山脊向远处的雪峰移动
:::
````

### [图文故事](http://localhost:5173/#studio/story) · `:::story`

同步切换照片和讲述，按步骤推进一组图片故事。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `side` | 图片位置 | `left` | `left` 左侧、`right` 右侧 |

````markdown
:::story {title: 山行手记}
- summit | 晨光 | 清晨六点，雪山最先接住阳光。
- lake | 倒影 | 风停下来，湖面变成了一面镜子。
- ridge | 回程 | 日落前，最后一缕光照亮回营的路。
:::
````

## 进阶图表

### [散点图](http://localhost:5173/#studio/scatter) · `:::scatter`

每个样本给出两个数值，悬停或聚焦查看数据坐标。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `sync` | 同页联动组 | 留空 | 组名相同，按标签或表格首列联动 |
| `x` | 横轴 | 留空 | 文本 |
| `y` | 纵轴 | 留空 | 文本 |

````markdown
:::scatter {title: 里程与爬升, x: 距离 (km), y: 爬升 (m)}
- 杉林 | 4 | 160
- 河谷 | 8 | 250
- 北坡 | 10 | 650
- 冰湖 | 12 | 560
- 山脊 | 18 | 920
- 南岭 | 16 | 530
- 峰顶 | 20 | 1200
:::
````

### [热力图](http://localhost:5173/#studio/heatmap) · `:::heatmap`

根据二维数据的大小显示色块深浅，点选格子读数。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `columns` | 列名 | 留空 | 文本 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::heatmap {title: 每周练习时长, columns: "一,二,三,四,五,六,日", unit: 分钟}
- 第 1 周 | 30,20,5,10,42,70,65
- 第 2 周 | 0,22,15,18,21,35,48
- 第 3 周 | 30,18,65,24,25,80,95
- 第 4 周 | 64,78,54,24,53,12,30
:::
````

### [瀑布图](http://localhost:5173/#studio/waterfall) · `:::waterfall`

自动计算正负变动后的累计值和最终合计。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::waterfall {title: 本月社群人数, unit: 人}
- 期初 | 320
- 活动新增 | 160
- 推荐加入 | 70
- 退出 | -80
- 回归 | 35
:::
````

### [箱线图](http://localhost:5173/#studio/boxplot) · `:::boxplot`

输入每组原始观测值，按线性插值计算四分位数，两端为最小和最大值。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::boxplot {title: 每组完赛用时, unit: 分钟}
- A 组 | 28,31,32,35,42,45,52
- B 组 | 35,41,45,48,50,54,55
- C 组 | 17,21,35,41,45,56,67
:::
````

### [矩形树图](http://localhost:5173/#studio/treemap) · `:::treemap`

用矩形面积比较不同类别的占比，点击查看精确数据。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `sync` | 同页联动组 | 留空 | 组名相同，按标签或表格首列联动 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::treemap {title: 路线类型分布, unit: 条}
- 森林 | 34
- 湖畔 | 24
- 河谷 | 16
- 山脊 | 13
- 草甸 | 8
- 城郊 | 5
:::
````

### [变化斜率图](http://localhost:5173/#studio/slope) · `:::slope`

用连线比较前后两个时期的数值，突出变化方向和差值。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `sync` | 同页联动组 | 留空 | 组名相同，按标签或表格首列联动 |
| `from` | 起点 | `上月` | 文本 |
| `to` | 终点 | `本月` | 文本 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::slope {title: 热门路线月访问量, unit: 次}
- 冰湖 | 90 | 55
- 河谷 | 52 | 100
- 杉林 | 21 | 40
- 山脊 | 35 | 14
:::
````

### [仪表盘](http://localhost:5173/#studio/gauge) · `:::gauge`

将读数映射到半圆刻度，支持绑定同页滑块。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 读数 | `68` | 0 至 1000，步长 1 |
| `max` | 量程 | `100` | 1 至 1000，步长 1 |
| `unit` | 单位 | 留空 | 文本 |
| `bind` | 绑定变量 | 留空 | 文本 |

````markdown
:::gauge {title: 设备负载, value: 68, unit: %}
:::
````

### [目标达成图](http://localhost:5173/#studio/target) · `:::target`

比较实际值和目标线，切换为各项目的完成比例。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `unit` | 单位 | 留空 | 文本 |

````markdown
:::target {title: 训练计划, unit: km}
- 徒步 | 51 | 60
- 慢跑 | 32 | 30
- 骑行 | 85 | 100
- 游泳 | 8 | 8
:::
````

## 开发图解

### [多文件代码](http://localhost:5173/#studio/code-tabs) · `:::code-tabs`

以文件名分组，切换后高亮对应语言并支持复制。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `advance` | 切换方式 | `manual` | `manual` 手动选择、`step` 跟随讲解，从首项开始 |

````markdown
:::code-tabs {title: 一张问候卡}
#### index.html
```html
<article class="greeting">
  <h1>早上好</h1>
  <p>今天也从一次小练习开始。</p>
</article>
```
#### style.css
```css
.greeting {
  border-radius: 18px;
  padding: 24px;
  background: #ffe9df;
}
```
:::
````

### [请求与响应](http://localhost:5173/#studio/request) · `:::request`

分步展示预设请求和返回结果，所有内容只在本地展示。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `method` | 方法 | `GET` | `GET` GET、`POST` POST、`PUT` PUT、`DELETE` DELETE |
| `path` | 请求路径 | 留空 | 文本 |
| `status` | 状态码 | `200` | 100 至 599，步长 1 |

````markdown
:::request {method: GET, path: /routes/7, status: 200}
#### 请求信息
```http
GET /routes/7
Accept: application/json
```
#### 返回结果
```json
{
  "id": 7,
  "name": "冰湖"
}
```
:::
````

### [消息时序图](http://localhost:5173/#studio/sequence) · `:::sequence`

每行写下发送方、接收方和消息，逐步展示调用关系。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::sequence {title: 加载路线详情}
- 浏览器 | 服务端 | 请求路线
- 服务端 | 数据库 | 查询编号
- 数据库 | 服务端 | 返回记录
- 服务端 | 浏览器 | 返回页面
:::
````

### [数据表关系](http://localhost:5173/#studio/schema) · `:::schema`

用小标题区分表结构，点选同名字段了解关联。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::schema {title: 向导与路线}
#### guides
- guide_id | int | PK
- name | text
- city | text
#### routes
- route_id | int | PK
- guide_id | int | FK
- title | text
:::
````

### [JSON 浏览器](http://localhost:5173/#studio/json-viewer) · `:::json-viewer`

展开或收起对象和数组，查看字段、类型和嵌套数据。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `depth` | 展开层数 | `2` | 0 至 8，步长 1 |

````markdown
:::json-viewer {title: 路线数据, depth: 2}
```json
{
  "route": "冰湖",
  "distance": 12,
  "open": true,
  "stops": ["溪流", "松林", "湖畔"]
}
```
:::
````

### [函数调用栈](http://localhost:5173/#studio/call-stack) · `:::call-stack`

用 push 和 pop 描述函数的调用和返回，分步演示栈的变化。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::call-stack {title: 查询路线}
- push | main() | 进入主函数
- push | loadRoute() | 读取路线信息
- push | parse() | 解析数据
- pop | parse() | 返回解析结果
- pop | loadRoute() | 返回路线信息
- pop | main() | 主函数执行完毕
:::
````

### [Git 分支图](http://localhost:5173/#studio/git-graph) · `:::git-graph`

按时间列出分支、提交和来源分支，逐步演示分叉与合并。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::git-graph {title: 一次功能迭代}
- main | 初始化
- map | 新建地图页面 | main
- main | 更新文档
- map | 增加路线图层
- main | 合并地图功能 | map
:::
````

### [日志筛选](http://localhost:5173/#studio/logs) · `:::logs`

用级别和关键词过滤日志，示例来自静态文本。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::logs {title: 路线导入日志}
- 09:00:01 | INFO | 开始加载 24 条路线
- 09:00:02 | WARN | 路线 07 缺少封面
- 09:00:03 | ERROR | 路线 11 的坐标格式不正确
- 09:00:05 | INFO | 导入完成，23 条成功
:::
````

## 交互实验

### [四则计算器](http://localhost:5173/#studio/calculator) · `:::calculator`

按输入顺序即时运算，支持小数、正负切换、百分数和清零。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 初始值 | `0` | -999999 至 999999，步长 0.01 |

````markdown
:::calculator {title: 试算一下, value: 0}
:::
````

### [联动计数器](http://localhost:5173/#studio/counter) · `:::counter`

用加减键控制数量，可以绑定同页的数字指标与进度条。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 初始值 | `6` | -10000 至 10000，步长 1 |
| `min` | 下限 | `0` | -10000 至 10000，步长 1 |
| `max` | 上限 | `24` | -10000 至 10000，步长 1 |
| `step` | 步长 | `1` | 1 至 1000，步长 1 |
| `unit` | 单位 | 留空 | 文本 |
| `bind` | 绑定变量 | 留空 | 文本 |

````markdown
:::counter {title: 报名人数, value: 6, unit: 人, max: 20, bind: people}
:::progress {title: 座位使用率, type: bar, bind: people, factor: 5}
:::
:::
````

### [函数图像](http://localhost:5173/#studio/function-plot) · `:::function-plot`

调节系数、平移和横坐标，观察二次函数或正弦函数的图像与取值。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `type` | 函数类型 | `quadratic` | `quadratic` 二次函数、`sine` 正弦函数 |
| `a` | 系数 a | `1` | -3 至 3，步长 0.1 |
| `b` | 平移 b | `-1` | -3 至 3，步长 0.1 |
| `x` | 取值 x | `1.5` | -4 至 4，步长 0.1 |

````markdown
:::function-plot {title: 抛物线怎样移动？, type: quadratic, a: 1, b: -1, x: 1.5}
:::
````

### [分数模型](http://localhost:5173/#studio/fraction) · `:::fraction`

点圆盘或拖动滑块切分面积，观察百分比和约分结果。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `numerator` | 分子 | `3` | 0 至 16，步长 1 |
| `denominator` | 分母 | `8` | 2 至 16，步长 1 |

````markdown
:::fraction {title: 涂色部分占多少？, numerator: 3, denominator: 8}
:::
````

### [二进制转换](http://localhost:5173/#studio/binary) · `:::binary`

逐位翻转一个字节，同时演示十进制求和与十六进制表示。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 字节值 | `42` | 0 至 255，步长 1 |

````markdown
:::binary {title: 一个字节的八个位, value: 42}
:::
````

### [逻辑门](http://localhost:5173/#studio/logic) · `:::logic`

切换逻辑门，点击输入节点或真值表的任意一行，观察电路输出。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `gate` | 逻辑门 | `AND` | `AND` 与门、`OR` 或门、`XOR` 异或门、`NAND` 与非门 |

````markdown
:::logic {title: 逻辑运算, gate: XOR}
:::
````

### [十进制数位](http://localhost:5173/#studio/place-value) · `:::place-value`

分别改变千、百、十、个位，观察计数珠和展开算式。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 初始数 | `2026` | 0 至 9999，步长 1 |

````markdown
:::place-value {title: 拆开四位数, value: 3426}
:::
````

### [掷骰实验](http://localhost:5173/#studio/probability) · `:::probability`

单次或批量掷骰，观察每个点数的出现次数与频率。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `batch` | 批量次数 | `100` | 2 至 10000，步长 1 |

````markdown
:::probability {title: 掷多少次会接近均匀？, batch: 100}
:::
````

## 演示结构

### [海报封面](http://localhost:5173/#studio/hero) · `:::hero`

全幅照片、满屏海报或左右图文封面。支持页内跳转，主视觉模式可强调文字。

内容格式为可嵌套组件。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `image` | 图片 | `ridge` | 文本 |
| `label` | 眉题 | 留空 | 文本 |
| `byline` | 署名 | 留空 | 文本 |
| `shade` | 暗角 | `65` | 10 至 90%，步长 1 |
| `variant` | 画面布局 | `poster` | `poster` 全幅照片、`cinema` 满屏海报、`product` 主视觉 |
| `position` | 纵向取景 | `50` | 0 至 100%，步长 1 |
| `action` | 跳转按钮 | 留空 | 文本 |
| `page` | 跳转页码 | `2` | 1 至 999，步长 1 |

````markdown
:::hero {variant: cinema, title: 沿着晨光出发, image: ridge, label: ALPINE JOURNAL / 01, byline: 山野工作室 · 徒步摄影, anim: stagger-focus, stagger: 120, duration: 740}
从一条步道开始，记录日出与山影。
:::
````

### [章节过场](http://localhost:5173/#studio/chapter) · `:::chapter`

用章节序号和主题词标出讲解内容的转折。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `number` | 章节序号 | `01` | 文本 |
| `label` | 章节标签 | `CHAPTER` | 文本 |

````markdown
:::chapter {number: 02, title: 在高山湖畔停留, anim: stagger-up}
从路线选择到拍摄时机
:::
````

### [可跳转目录](http://localhost:5173/#studio/agenda) · `:::agenda`

按项目浏览章节摘要，放映多页文稿时可直达目标页。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::agenda {title: 今日行程}
- 2 | 冰湖小径 | 沿溪流进入高山森林
- 4 | 日出拍摄 | 寻找适合的机位
- 6 | 徒步复盘 | 记录距离和海拔变化
:::
````

### [分层大纲](http://localhost:5173/#studio/outline) · `:::outline`

用缩进表达层级，单独收起或展开每个主题。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `open` | 默认状态 | `all` | `all` 全部展开、`first` 只展开第一项、`none` 全部收起 |

````markdown
:::outline {title: 如何准备一次徒步？}
- 规划路线
  - 标记补给点和集合点
  - 下载离线地图
- 整理器材
  - 装好相机与镜头
  - 备齐存储卡和电池
- 记录旅途
  - 保存照片、坐标与文字
:::
````

### [讲者名片](http://localhost:5173/#studio/profile) · `:::profile`

用姓名、角色、简介与专长标签介绍讲者。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `role` | 身份 | 留空 | 文本 |
| `avatar` | 头像 | 留空 | 文本 |
| `tags` | 专长标签 | 留空 | 文本 |

````markdown
:::profile {title: 林晓, role: 户外摄影师, avatar: summit, tags: "徒步,风光摄影,数字后期"}
用照片记录高山环境与光线的变化，分享从选址到成片的实地经验。
:::
````

### [鸣谢名单](http://localhost:5173/#studio/credits) · `:::credits`

按分工排列参与者，可逐行点亮每组贡献。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `note` | 落款 | 留空 | 文本 |

````markdown
:::credits {title: 感谢同行, note: 山野工作室}
- 路线策划 | 林晓 · 叶子
- 摄影记录 | 沈川 · 小舒
- 数据整理 | 方木
- 视觉设计 | 何青
:::
````

### [行动按钮](http://localhost:5173/#studio/cta) · `:::cta`

为阅读资料或报名页面提供可访问链接，支持一键复制。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `label` | 按钮文案 | `打开链接` | 文本 |
| `url` | 地址 | 留空 | 文本 |

````markdown
:::cta {title: 继续学习, label: 阅读 Vue 指南, url: https://cn.vuejs.org/guide/introduction.html}
试着用 Vue 做一个自己的登山里程计。
:::
````

### [分享二维码](http://localhost:5173/#studio/qrcode) · `:::qrcode`

在本地将网址或文本编码为可扫描的二维码，支持复制原文。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `value` | 扫码内容 | 留空 | 文本 |
| `size` | 显示宽度 | `13` | 7 至 18em，步长 1 |

````markdown
:::qrcode {title: 扫码查看项目, value: https://github.com/xuanseus/md2ppt}
打开项目主页，获取源码和使用说明。
:::
````

## 项目与运营

### [任务看板](http://localhost:5173/#studio/kanban) · `:::kanban`

用小标题分列，点任务下方的箭头移动卡片，同步更新各列数量。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::kanban {title: 本周迭代}
#### 待处理
- 规划离线包
- 调研投影设备
#### 进行中
- 整理教学素材
- 校对演示文稿
#### 已完成
- 确认课程大纲
:::
````

### [价格方案](http://localhost:5173/#studio/pricing) · `:::pricing`

切换月付与年付，自动计算年付折扣。可指定重点推荐的方案。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `currency` | 货币 | `¥` | 文本 |
| `discount` | 年付优惠 | `20` | 0 至 95%，步长 1 |
| `featured` | 推荐方案 | `2` | 1 至 6，步长 1 |

````markdown
:::pricing {title: 为团队选个计划, featured: 2, discount: 20}
- 体验版 | 0 | 个人空间,公开文稿,基础组件
- 创作版 | 30 | 私密文稿,全部组件,离线演示
- 协作版 | 90 | 多人协作,团队素材库,版本记录
:::
````

### [团队名片](http://localhost:5173/#studio/team) · `:::team`

点选成员查看分工，最后一列可填写头像路径。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::team {title: 山野工作室}
- 林晓 | 内容策划 | 确定拍摄主题与叙事路线。
- 顾晨 | 摄影 | 记录雪山日出与沿途的植被。
- 郑清 | 视觉设计 | 负责版面编排、配色和插画。
- 陈默 | 开发 | 制作交互式地图并发布网站。
:::
````

### [用户评价](http://localhost:5173/#studio/reviews) · `:::reviews`

按星级计算均分，用圆点切换评价或跟随放映顺序逐条展示。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::reviews {title: 他们怎么说}
- 李薇 · 讲师 | 5 | 学员能在同一页里读代码、看输出，问题一下就具体了。
- 周宁 · 设计师 | 4 | 两个方案放在一起拉动对比，大家更容易看出区别。
- 罗杰 · 开发者 | 5 | 第一次用 Markdown 就做出了能现场调参数的演示。
:::
````

### [指标趋势卡](http://localhost:5173/#studio/kpi) · `:::kpi`

按时间顺序填入多期数值，点击小图查看上期、本期和变化量。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `sync` | 同页联动组 | 留空 | 组名相同，按标签或表格首列联动 |

````markdown
:::kpi {title: 学习周报}
- 活跃学员 | 315,402,378,489,583,621 | 人
- 提交作业 | 98,84,128,168,141,182 | 份
- 平均用时 | 32,39,34,37,33,27 | 分钟
:::
````

### [预算分配](http://localhost:5173/#studio/budget) · `:::budget`

拖动各项开支，实时查看占比、剩余金额或超支金额。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `target` | 总预算 | `10000` | 1 至 1000000，步长 1 |
| `unit` | 单位 | `元` | 文本 |

````markdown
:::budget {title: 课程制作预算, target: 10000, unit: 元}
- 场地 | 2500
- 设备 | 3500
- 设计 | 1800
- 交通 | 800
:::
````

### [日程月历](http://localhost:5173/#studio/calendar) · `:::calendar`

根据年月生成月历，高亮活动日期，点选任意一天查看安排。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `year` | 年份 | `2026` | 1900 至 2200，步长 1 |
| `month` | 月份 | `6` | 1 至 12，步长 1 |

````markdown
:::calendar {title: 六月活动日历, year: 2026, month: 6}
- 3 | 10:00 | 讲师碰头会
- 3 | 15:00 | 设备调试
- 11 | 第一讲 · 网页基础
- 18 | 第二讲 · 交互设计
- 25 | 作品展示
:::
````

### [版本日志](http://localhost:5173/#studio/changelog) · `:::changelog`

用小标题划分版本，按自定义类型筛选更新。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::changelog {title: 产品更新}
#### v3.1 · 6 月
- 新增 | 现场互动投票
- 优化 | 放映页面的触控操作
#### v3.0 · 5 月
- 新增 | 可视化组件中心
- 修复 | 窄屏上的标题换行
#### v2.9 · 4 月
- 优化 | 预览图的加载速度
:::
````

## 分析框架

### [SWOT 分析](http://localhost:5173/#studio/swot) · `:::swot`

分四个象限展示内外部因素，逐步聚焦优势、劣势、机会和威胁。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::swot {title: 徒步社群的新路线}
- 优势 | 本地向导经验丰富，熟悉林间近路。
- 劣势 | 团队规模有限，接待人数少。
- 机会 | 周末短途活动需求增加。
- 威胁 | 季节变化影响高山步道的开放。
:::
````

### [优先级矩阵](http://localhost:5173/#studio/quadrant) · `:::quadrant`

用两个百分制维度定位任务，点选任务查看优先级和说明。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `x` | 横轴 | `紧急程度` | 文本 |
| `y` | 纵轴 | `重要程度` | 文本 |

````markdown
:::quadrant {title: 发布前先做什么？}
- 修复登录 | 78 | 85 | 影响用户进入系统
- 性能优化 | 22 | 75 | 分阶段完成
- 更新海报 | 75 | 23 | 可以交给设计同事
- 调整配色 | 24 | 32 | 排入后续版本
:::
````

### [集合关系](http://localhost:5173/#studio/venn) · `:::venn`

选择左右区域或交集，查看两个概念的共性与差异。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `left` | 左集合 | `摄影` | 文本 |
| `right` | 右集合 | `徒步` | 文本 |

````markdown
:::venn {title: 摄影与徒步}
- 光影 | 观察色温和明暗，寻找画面的层次。
- 观察 | 保持好奇，主动留意周围的变化。
- 路线 | 估算距离和耗时，记录沿途地形。
:::
````

### [层级金字塔](http://localhost:5173/#studio/pyramid) · `:::pyramid`

从基础向上逐层构建结构，点击层级查看说明。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::pyramid {title: 让照片讲故事}
- 记录 | 先准确记录时间、地点和人物。
- 取舍 | 明确画面主体，舍弃干扰元素。
- 关系 | 通过前景和背景建立空间联系。
- 表达 | 让每一次选择服务于主题。
:::
````

### [项目甘特图](http://localhost:5173/#studio/gantt) · `:::gantt`

输入开始周期和持续时长，点击任务查看排期与负责人。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `unit` | 周期前缀 | `W` | 文本 |
| `periods` | 总周期 | `8` | 3 至 24，步长 1 |

````markdown
:::gantt {title: 路线应用排期, periods: 8, unit: W}
- 调研 | 1 | 2 | 林晓
- 设计 | 2 | 3 | 杨帆
- 开发 | 4 | 4 | 李元
- 测试 | 6 | 2 | 江川
- 上线 | 8 | 1 | 运营组
:::
````

### [因果鱼骨图](http://localhost:5173/#studio/fishbone) · `:::fishbone`

把问题放在主轴末端，逐支梳理可能的原因。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `result` | 结果 | `问题` | 文本 |

````markdown
:::fishbone {title: 为什么延迟出发？, result: 行程延误}
- 人员 | 集合地点通知不清楚
- 设备 | 相机出发前才开始充电
- 路线 | 临时调整爬升计划
- 车辆 | 接驳车到达时间晚
- 天气 | 等候晨雾散去
- 物资 | 补给品未提前分装
:::
````

### [循环流程](http://localhost:5173/#studio/cycle) · `:::cycle`

围绕中心问题循环讲解，一键回到起点。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::cycle {title: 产品迭代}
- 观察 | 收集用户遇到的实际问题。
- 假设 | 提出一个可以验证的改进想法。
- 验证 | 邀请用户试用新版本。
- 复盘 | 对照结果，决定下一次改进方向。
:::
````

### [组织结构](http://localhost:5173/#studio/org) · `:::org`

用小标题建立团队分支，选择分支查看成员和职责。

内容格式为用四级标题分组。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::org {title: 山野项目组}
#### 内容组
- 文案 · 林晓
- 摄影 · 叶子
#### 研发组
- 前端 · 杨帆
- 后端 · 江川
#### 运营组
- 行程 · 方木
- 活动 · 陆原
:::
````

## 课堂练习

### [记忆卡片](http://localhost:5173/#studio/flashcards) · `:::flashcards`

翻看答案后标记掌握程度，没记住的卡片会回到队尾。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::flashcards {title: 前端术语复习}
- HTML | 网页的内容结构
- CSS | 控制页面的样式与布局
- JavaScript | 处理数据与响应事件
:::
````

### [现场计票](http://localhost:5173/#studio/poll) · `:::poll`

在演示设备上手动累加票数，支持撤回与实时占比。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::poll {title: 下次想学什么？}
- 页面设计 | 6
- 动画实践 | 11
- 数据图表 | 8
- 项目部署 | 3
:::
````

### [多选题](http://localhost:5173/#studio/multi-quiz) · `:::multi-quiz`

可同时勾选多个答案，提交后显示正确选项和解释。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `answer` | 正确选项 | `AC` | 文本 |
| `question` | 题目 | 留空 | 文本 |

````markdown
:::multi-quiz {answer: AC}
哪些属于浏览器事件？
- A. click
- B. padding
- C. keydown
- D. margin

> 点击和按键会触发事件，另外两项是样式属性。
:::
````

### [填空练习](http://localhost:5173/#studio/fill) · `:::fill`

双层方括号标出空格，竖线分隔同义答案。支持多空核对。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `hint` | 提示 | 留空 | 文本 |

````markdown
:::fill {title: 补全网页三要素, hint: 使用英文缩写}
[[HTML]] 组织内容，[[CSS]] 负责样式，[[JavaScript|JS]] 处理交互。
:::
````

### [连线配对](http://localhost:5173/#studio/matching) · `:::matching`

先选左侧词语，再选对应解释，可打乱顺序重新练习。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::matching {title: 符号配对}
- # | 标题
- **文字** | 加粗
- > | 引用
- --- | 分页
:::
````

### [步骤排序](http://localhost:5173/#studio/reorder) · `:::reorder`

按正确顺序写下步骤，演示时调整、检查和重新打乱。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::reorder {title: 排出一次演示的顺序}
- 编写 Markdown 文稿
- 在组件中心预览
- 构建离线版本
- 打开文件进行放映
:::
````

### [随机转盘](http://localhost:5173/#studio/wheel) · `:::wheel`

从最多 16 个选项中随机选择一项，用于分组或课堂抽题。

内容格式为逐行数据。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |

````markdown
:::wheel {title: 今天谁来分享？}
- 松林组
- 雪山组
- 湖泊组
- 草原组
- 峡谷组
- 星辰组
:::
````

### [互动白板](http://localhost:5173/#studio/whiteboard) · `:::whiteboard`

用鼠标或触控笔在画布上书写，支持换色、撤销和擦除。

内容格式为正文。

| 参数 | 含义 | 默认值 | 可选值或范围 |
| --- | --- | --- | --- |
| `title` | 标题 | 留空 | 文本 |
| `size` | 笔触粗细 | `5` | 2 至 18px，步长 1 |

````markdown
:::whiteboard {title: 画出你的思路, size: 5}
试着画出浏览器向服务器发出请求的过程
:::
````
