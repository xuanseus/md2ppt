import { createRegistry, text, range, select, advance, panelCues, demoSync } from '../engine/registry'
import { itemsOf, type Definition } from '../engine/model'
import { focusGroups, pointsOf, transcript } from './data'
import { extensions } from './extensions'

const families = import.meta.glob<Definition[]>('./families/*.ts', { eager: true, import: 'default' })

const title = text('标题')
const unit = text('单位')
const bind = text('绑定变量', '', '与滑块同名，如 load')
const factor = range('数值倍率', 1, 0, 10, '×', .1)
const gap = range('间距', 14, 0, 40, 'px')
const radius = range('圆角', 18, 0, 36, 'px')
const frame = select('分栏外观', 'tiles', { tiles: '独立卡片', sheet: '连续画纸', ruled: '栏目分隔' })
const tone = select('卡片样式', 'normal', { normal: '标准', accent: '强调色', soft: '浅色', plain: '透明' })
const byItems: Definition['countCues'] = n => itemsOf(n).length - 1

/** This metadata drives parsing, the inspector, examples and the component browser. */
export const library = createRegistry([
  {
    name: 'bento', title: 'Bento 网格', group: '布局与卡片', body: 'container',
    description: '用不同尺寸的内容块，组合图片、图表和关键指标。',
    fields: {
      cols: range('网格列数', 4, 2, 6), gap, radius, frame, title, label: text('眉题'),
      direction: select('主卡位置', 'left', { left: '左侧', right: '右侧' }),
    },
    example: `:::bento {cols: 4, gap: 12, radius: 21, anim: stagger-focus, stagger: 110, duration: 680}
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
:::`,
  },
  {
    name: 'grid', title: '分栏布局', group: '布局与卡片', body: 'container',
    description: '按列对齐多组内容，子组件可独立跨行、跨列。',
    fields: { cols: range('网格列数', 3, 1, 6), gap, radius, frame, title, label: text('眉题') },
    example: `:::grid {cols: 3, gap: 16, frame: ruled, anim: stagger-center, stagger: 140}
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
:::`,
  },
  {
    name: 'card', title: '聚光卡片', group: '布局与卡片', body: 'container',
    description: '把图文或其他组件放进卡片，指针移动时跟随光影。',
    fields: { title, label: text('眉题'), image: text('背景图', '', 'summit 或 ./assets/photo.jpg'), tone, radius,
      treatment: select('图文关系', 'overlay', { overlay: '文字叠图', print: '照片与图注' }),
      height: range('图片最低高度', 10, 5, 28, 'em'),
      position: range('纵向取景', 41, 0, 100, '%'),
      effect: select('悬停效果', 'spotlight', { spotlight: '聚光', tilt: '轻倾斜', none: '无' }) },
    example: `:::card {image: summit, title: 山的另一面, label: FIELD NOTES / 01, effect: tilt}
清晨六点，第一束光越过雪线。
:::`,
  },
  {
    name: 'metric', title: '数字指标', group: '数据可视化', body: 'raw',
    description: '数字平滑滚动至目标值，也可以关联滑块实时更新。',
    fields: { title, value: range('数值', 0, -1000000, 1000000, '', .01), unit, tone, bind, factor },
    example: `:::metric {title: 本月活跃用户, value: 12860, unit: 人, tone: accent}
较上月增长 16.8%
:::`,
  },
  {
    name: 'progress', title: '进度指示', group: '数据可视化', body: 'raw',
    description: '在环形与线形之间切换，展示目标完成度。',
    fields: { title, value: range('进度', 75, 0, 100, '%'),
      type: select('显示形式', 'ring', { ring: '环形', bar: '横条' }), bind, factor },
    example: `:::progress {title: 本周学习进度, value: 76, type: ring}
:::`,
  },
  {
    name: 'chart', title: '动态图表', group: '数据可视化', body: 'list',
    description: '逐行录入标签和数值。可悬停查看数据，也可跟随讲解逐点揭示。',
    fields: { title, type: select('图表类型', 'line', { line: '折线图', bar: '柱状图' }), unit, advance },
    countCues: b => b.props.advance === 'step' ? pointsOf(b).length - 1 : 0,
    example: `:::chart {title: 每日学习时长, type: line, unit: min, advance: step, anim: lens}
- 周一 | 25
- 周二 | 42
- 周三 | 34
- 周四 | 64
- 周五 | 56
- 周六 | 90
- 周日 | 78
:::`,
  },
  {
    name: 'slider', title: '联动滑块', group: '数据可视化', body: 'container',
    description: '拖动滑块，让同页绑定相同变量的指标与进度同步变化。',
    fields: { title, bind, unit, value: range('初始值', 45, 0, 1000), min: range('最小值', 0, 0, 1000),
      max: range('最大值', 100, 1, 1000), step: range('步长', 1, 1, 50) },
    example: `:::slider {title: 模拟线程负载, bind: load, value: 64, unit: %}
:::grid {cols: 2}
:::metric {title: 估算功耗, bind: load, factor: 1.5, unit: W, tone: accent}
:::
:::progress {title: CPU 使用率, bind: load, type: bar}
:::
:::
:::`,
  },
  {
    name: 'flow', title: '流程图', group: '交互与教学', body: 'list', countCues: byItems,
    description: '按步骤点亮节点、绘制连线，逐段讲解数据流向。',
    fields: { title, direction: select('排列方式', 'horizontal', { horizontal: '横向', vertical: '纵向' }) },
    example: `:::flow {title: 一次网页请求}
- 浏览器 | 输入网址，发送请求
- 网关 | 将请求转发给对应服务
- 应用服务 | 执行业务逻辑，读取数据
- 数据库 | 返回查询结果
:::`,
  },
  {
    name: 'steps', title: '分步讲解', group: '交互与教学', body: 'list', countCues: byItems,
    description: '一次讲解一个知识点，可按步骤回退或直接跳转。',
    fields: { title, mode: select('后续步骤', 'dim', { dim: '弱化显示', hide: '逐步揭示' }), sync: demoSync },
    example: `:::steps {title: 从源码到网页}
- 编写 | 用 Markdown 组织内容
- 解析 | 将文本转换成结构化节点
- 渲染 | 按布局组合各个组件
- 演示 | 用空格逐步推进
:::`,
  },
  {
    name: 'tabs', title: '标签切换', group: '交互与教学', body: 'panels',
    description: '在同一个区域切换不同内容，每个标签页都能嵌套组件。',
    fields: { title, active: range('默认标签', 1, 1, 10), advance },
    countCues: panelCues,
    example: `:::tabs {title: 前端三件套}
#### HTML
**定义结构**

用 ` + '`' + `<button>` + '`' + ` 声明一个按钮。
#### CSS
**设置外观**

调整按钮的背景、间距与圆角。
#### JavaScript
**响应操作**

监听点击事件，再更新界面内容。
:::`,
  },
  {
    name: 'accordion', title: '折叠面板', group: '交互与教学', body: 'panels',
    description: '用小标题划分问题，随时展开答案或收起细节。',
    fields: { title, active: range('默认展开', 1, 0, 10),
      mode: select('展开模式', 'multiple', { multiple: '同时展开', single: '每次一项' }) },
    example: `:::accordion {title: 课前问题}
#### 需要编程基础吗？
从创建第一个网页开始，跟着示例一步步练习。
#### 需要准备哪些工具？
一台电脑、一个浏览器和一个文本编辑器。
#### 如何复习？
修改示例中的参数，对比前后的效果。
:::`,
  },
  {
    name: 'quiz', title: '互动问答', group: '交互与教学', body: 'list',
    description: '点击选项获得即时反馈，答对后展示解析，支持重新作答。',
    fields: { answer: text('正确选项', 'B'), question: text('题目', '', '留空时读取正文') },
    example: `:::quiz {answer: B}
JavaScript 在网页中主要负责什么？
- A. 定义内容结构
- B. 响应用户交互
- C. 设置页面样式

> JavaScript 监听事件并更新页面，HTML 定义结构，CSS 控制样式。
:::`,
  },
  {
    name: 'reveal', title: '翻转揭晓', group: '交互与教学', body: 'container', countCues: () => 1,
    description: '先展示问题，点击卡片或推进一步后揭开答案。',
    fields: { question: text('问题', '猜猜答案？'), effect: select('揭晓方式', 'flip', { flip: '翻面', fade: '淡入' }) },
    example: `:::reveal {question: 浏览器如何记住登录状态？}
**Cookie**

浏览器保存服务器给出的会话标识，并在后续请求中按规则携带它。
:::`,
  },
  {
    name: 'code-focus', title: '代码聚焦', group: '代码演示', body: 'raw', countCues: n => focusGroups(n).length - 1,
    description: '用竖线分隔讲解步骤，行号支持单行、区间和组合。',
    fields: { title, lang: text('默认语言', 'javascript'), lines: text('高亮行组', '', '1|2-4|5'), notes: text('逐步讲解', '', '准备数据|处理数据|输出结果'), sync: demoSync },
    example: [
      ':::code-focus {title: total.js, lines: 1|3-5|7, notes: 用数组存储三件商品的价格|从零开始逐项累加|打印总价 73, anim: sweep-up}',
      '```javascript', 'const prices = [12, 25, 36]', '',
      'function total(items) {', '  return items.reduce((sum, n) => sum + n, 0)', '}',
      '', 'console.log(total(prices))', '```', ':::',
    ].join('\n'),
  },
  {
    name: 'terminal', title: '模拟终端', group: '代码演示', body: 'raw', countCues: n => transcript(n).length - 1,
    description: '按顺序演示预设命令和输出。只播放文本，不执行任何命令。',
    fields: { title, speed: range('打字间隔', 32, 0, 100, 'ms') },
    example: `:::terminal {title: ~/hello-web, speed: 36}
$ node --version
v22.17.0
$ npm install
added 36 packages in 2s
$ npm run dev
Local  http://localhost:5173/
:::`,
  },
  ...extensions,
  ...Object.values(families).flat(),
])
